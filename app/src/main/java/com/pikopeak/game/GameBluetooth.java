package com.pikopeak.game;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.Closeable;
import java.io.IOException;
import java.net.ProtocolException;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** Bluetooth Classic between two previously paired phones. No scans or location access. */
final class GameBluetooth {
    static final int REQUEST_CONNECT = 721;
    private static final UUID SERVICE = UUID.fromString("9358a60e-e4bc-42f4-8c09-d91583b90f27");
    private enum Action { LIST, HOST, JOIN }

    private final Activity owner;
    private final WebView game;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService workers = Executors.newCachedThreadPool();
    private final Map<String, BluetoothDevice> devices = new HashMap<>();
    private final AtomicInteger generation = new AtomicInteger();
    private volatile Session current;
    // Updated on the activity thread only after a successful protocol handshake.
    private BluetoothDevice lastPeer;
    private Action lastRole;
    private boolean requesting;
    private boolean destroyed;

    GameBluetooth(Activity owner, WebView game) {
        this.owner = owner;
        this.game = game;
    }

    @JavascriptInterface public int attempt() { return generation.get(); }
    @JavascriptInterface public void host() { request(Action.HOST, null); }
    @JavascriptInterface public void list() { request(Action.LIST, null); }
    @JavascriptInterface public void join(String id) { request(Action.JOIN, id); }
    @JavascriptInterface public void close() { end(false); }
    @JavascriptInterface public void leave() { end(true); }

    private void request(Action action, String id) {
        int token = generation.incrementAndGet();
        main.post(() -> start(action, devices.get(id), token, false));
    }

    @JavascriptInterface
    public void reconnect() {
        int token = generation.incrementAndGet();
        main.post(() -> start(lastRole, lastPeer, token, true));
    }

    private void end(boolean notifyPeer) {
        generation.incrementAndGet();
        main.post(() -> reset(notifyPeer));
    }

    @JavascriptInterface
    public void send(String json) {
        Session active = current;
        if (active != null && active.token == attempt() && active.ready &&
                !active.frames.enqueue(json)) active.error("overflow");
    }

    @JavascriptInterface
    public void settings() {
        int token = generation.incrementAndGet();
        main.post(() -> {
            if (destroyed || token != attempt()) return;
            reset(false);
            try {
                owner.startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
            } catch (RuntimeException unavailable) {
                event(token, "error", JSONObject.quote("settings"));
            }
        });
    }

    private boolean allowed() {
        return Build.VERSION.SDK_INT < 31 ||
                owner.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) ==
                        PackageManager.PERMISSION_GRANTED;
    }

    private void start(Action action, BluetoothDevice device, int token, boolean retry) {
        if (destroyed || token != attempt()) return;
        if (retry) {
            detach(false);
            if (device == null || action == null) {
                event(token, "error", JSONObject.quote("unpaired"));
                return;
            }
        } else {
            reset(false);
        }
        Session next = new Session(action, device, token);
        current = next;
        if (requesting) return; // Resolve only the latest request after the system dialog.
        if (allowed()) {
            workers.execute(next);
        } else if (retry) {
            next.error("permission");
        } else {
            requesting = true;
            try {
                owner.requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT}, REQUEST_CONNECT);
            } catch (RuntimeException unavailable) {
                requesting = false;
                next.error("permission");
            }
        }
    }

    void permissionResult() {
        if (!requesting) return;
        requesting = false;
        Session active = current;
        if (active == null || active.token != attempt()) return;
        if (allowed()) workers.execute(active);
        else active.error("permission");
    }

    private void detach(boolean notifyPeer) {
        Session old = current;
        if (old != null) old.leaving = notifyPeer && old.ready;
        current = null;
        devices.clear();
        if (old != null) old.stop();
    }

    private void reset(boolean notifyPeer) {
        lastPeer = null;
        lastRole = null;
        detach(notifyPeer);
    }

    void destroy() {
        destroyed = true;
        generation.incrementAndGet();
        reset(false);
        workers.shutdown();
    }

    // Only fixed event names go into the code. All text from peers is JSON-quoted data.
    private void event(int token, String type, String encoded) {
        String safe = encoded.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
        // A callback already queued to WebView can run *after* the player starts
        // another attempt or leaves. Check the generation again at delivery.
        game.evaluateJavascript("window.PikoBluetooth && PikoBluetooth.attempt()===" + token +
                " && window.pikoBluetooth && window.pikoBluetooth('" +
                type + "'," + safe + ")", null);
    }

    private static void release(Closeable resource) {
        if (resource == null) return;
        try {
            resource.close();
        } catch (IOException | RuntimeException ignored) {
            // The other end or the OS may have already torn down the channel.
        }
    }

    @SuppressLint("MissingPermission") // Checked by start/permissionResult and again on revocation.
    private final class Session implements Runnable {
        final Action action;
        final BluetoothDevice device;
        final int token;
        final AtomicInteger pending = new AtomicInteger();
        final CountDownLatch readerDone = new CountDownLatch(1);
        final Runnable timeout = () -> {
            if (current == this && !this.ready) error("timeout");
        };
        volatile boolean ready;
        volatile boolean leaving;
        volatile BluetoothServerSocket server;
        volatile BluetoothSocket socket;
        BluetoothFrames frames;

        Session(Action action, BluetoothDevice device, int token) {
            this.action = action;
            this.device = device;
            this.token = token;
        }

        // Session identity prevents callbacks and timers from a cancelled attempt
        // being delivered to the next game, even if a socket was still opening.
        void post(Runnable action) {
            main.post(() -> { if (current == this && token == attempt()) action.run(); });
        }

        void event(String type, String encoded) {
            GameBluetooth.this.event(token, type, encoded);
        }

        void stop() {
            main.removeCallbacks(timeout);
            if (ready) frames.stop(leaving);
            workers.execute(() -> {
                release(server); // Abort a blocking accept, connect, read or write.
                if (leaving) {
                    // Give the writer a chance to flush BYE and let the peer hang up.
                    // A broken link must never keep the socket or activity alive.
                    try {
                        readerDone.await(750, TimeUnit.MILLISECONDS);
                    } catch (InterruptedException interrupted) {
                        Thread.currentThread().interrupt();
                    }
                }
                release(socket);
            });
        }

        void error(String reason) {
            post(() -> {
                detach(false);
                event("error", JSONObject.quote(reason));
            });
        }

        void disconnected() {
            post(() -> {
                detach(false);
                event("closed", JSONObject.quote("disconnected"));
            });
        }

        String name(BluetoothDevice peer) {
            String label = peer.getName();
            return label == null || label.trim().isEmpty() ? "Bluetooth device" : label;
        }

        void listPaired(Set<BluetoothDevice> paired) throws JSONException {
            JSONArray result = new JSONArray();
            Map<String, BluetoothDevice> byId = new HashMap<>();
            for (BluetoothDevice peer : paired) {
                String id = UUID.randomUUID().toString();
                byId.put(id, peer);
                result.put(new JSONObject().put("id", id).put("name", name(peer)));
            }
            String encoded = result.toString();
            post(() -> {
                devices.putAll(byId);
                event("devices", encoded);
            });
        }

        boolean paired(BluetoothAdapter adapter, BluetoothDevice peer) {
            return peer != null && peer.getBondState() == BluetoothDevice.BOND_BONDED &&
                    adapter.getBondedDevices().contains(peer);
        }

        void listen(BluetoothAdapter adapter) throws IOException {
            try (BluetoothServerSocket listener =
                         adapter.listenUsingRfcommWithServiceRecord("Piko Peak", SERVICE)) {
                server = listener;
                if (current != this) return;
                post(() -> event("waiting", "\"\""));
                while (current == this) {
                    socket = listener.accept();
                    BluetoothDevice incoming = socket.getRemoteDevice();
                    // A user may have completed system pairing after we started
                    // listening. During recovery, nobody else may take their seat.
                    if ((device == null || device.equals(incoming)) && paired(adapter, incoming)) return;
                    release(socket);
                    socket = null;
                }
            } finally {
                server = null;
            }
        }

        @Override public void run() {
            try {
                if (current != this) return;
                BluetoothManager manager = owner.getSystemService(BluetoothManager.class);
                BluetoothAdapter adapter = manager == null ? null : manager.getAdapter();
                if (adapter == null) { error("unsupported"); return; }
                if (!adapter.isEnabled()) { error("off"); return; }
                if (action == Action.LIST) {
                    listPaired(adapter.getBondedDevices());
                    return;
                }
                if ((device != null || action == Action.JOIN) && !paired(adapter, device)) {
                    error("unpaired");
                    return;
                }
                if (action == Action.HOST) {
                    listen(adapter);
                    post(() -> main.postDelayed(timeout, 6000));
                } else {
                    socket = device.createRfcommSocketToServiceRecord(SERVICE);
                    if (current != this) return;
                    post(() -> main.postDelayed(timeout, 20000));
                    socket.connect();
                }
                if (current != this) return;
                BluetoothDevice peer = socket.getRemoteDevice();
                if ((device != null && !device.equals(peer)) || !paired(adapter, peer)) {
                    error("unpaired");
                    return;
                }
                String label = JSONObject.quote(name(peer));
                frames = new BluetoothFrames(socket.getInputStream(), socket.getOutputStream());
                frames.handshake();
                ready = true;
                if (current != this) return;
                workers.execute(this::write);
                post(() -> {
                    main.removeCallbacks(timeout);
                    lastRole = action;
                    lastPeer = peer;
                    event("connected", label);
                });
                while (current == this || leaving) {
                    String incoming = frames.read();
                    if (leaving) continue;
                    String encoded = JSONObject.quote(incoming);
                    if (BluetoothFrames.BYE.equals(incoming)) {
                        post(() -> {
                            reset(false);
                            event("message", encoded);
                        });
                        return;
                    }
                    if (pending.incrementAndGet() > 64) { error("overflow"); return; }
                    post(() -> {
                        pending.decrementAndGet();
                        event("message", encoded);
                    });
                }
            } catch (ProtocolException incompatible) {
                error("version");
            } catch (SecurityException denied) {
                error("permission");
            } catch (IOException | JSONException | RuntimeException failure) {
                if (ready) disconnected();
                else error("connect");
            } finally {
                release(socket);
                readerDone.countDown();
            }
        }

        void write() {
            try {
                frames.writeLoop();
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
                disconnected();
            } catch (IOException | RuntimeException failure) {
                disconnected();
            }
        }
    }
}
