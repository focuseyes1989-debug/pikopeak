package com.pikopeak.game;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.EOFException;
import java.io.PipedInputStream;
import java.io.PipedOutputStream;
import java.net.ProtocolException;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

// javac -encoding UTF-8 -d build/checks/bluetooth app/src/main/java/com/pikopeak/game/BluetoothFrames.java tools/BluetoothFramesTest.java
// java -cp build/checks/bluetooth com.pikopeak.game.BluetoothFramesTest
public final class BluetoothFramesTest {
    private static void check(boolean valid) {
        if (!valid) throw new AssertionError();
    }

    private static BluetoothFrames input(int... raw) {
        byte[] bytes = new byte[raw.length];
        for (int k = 0; k < raw.length; ++k) bytes[k] = (byte) raw[k];
        return new BluetoothFrames(new ByteArrayInputStream(bytes), new ByteArrayOutputStream());
    }

    private static void limits() throws Exception {
        BluetoothFrames sink = input();
        check(!sink.enqueue(null) && !sink.enqueue("") && !sink.enqueue("x".repeat(16385)));
        check(!sink.enqueue("♥".repeat(6000)));
        for (int i = 0; i < 64; ++i) check(sink.enqueue("[]"));
        check(!sink.enqueue("[]"));
        sink.stop(false);
        sink.writeLoop();
        try {
            input(0x50,0x49,0x4b,0x4f,0,1).handshake();
            throw new AssertionError("Pre-reconnect game version accepted");
        } catch (ProtocolException expected) {}
        for (int length : new int[]{0, 16385, 65535}) {
            try {
                input(length >> 8, length).read();
                throw new AssertionError("Invalid length accepted");
            } catch (ProtocolException expected) {}
        }
        try {
            input(0, 3, 1).read();
            throw new AssertionError("Broken frame accepted");
        } catch (EOFException expected) {}
    }

    private static void leave() throws Exception {
        ByteArrayOutputStream packets = new ByteArrayOutputStream();
        BluetoothFrames sender = new BluetoothFrames(new ByteArrayInputStream(new byte[0]), packets);
        for (int i = 0; i < 64; ++i) check(sender.enqueue("[\"tick\"]"));
        sender.stop(true);
        sender.stop(false);
        check(!sender.enqueue("[\"tick\"]"));
        sender.writeLoop();
        BluetoothFrames receiver = new BluetoothFrames(
                new ByteArrayInputStream(packets.toByteArray()), new ByteArrayOutputStream());
        check(receiver.read().equals("[\"bye\"]"));
        try {
            receiver.read();
            throw new AssertionError("Unexpected trailing frame");
        } catch (EOFException expected) {}
    }

    private static void duplex() throws Exception {
        // Small pipes force segmentation of a game snapshot across multiple reads.
        PipedInputStream first = new PipedInputStream(1024);
        PipedInputStream second = new PipedInputStream(1024);
        BluetoothFrames host = new BluetoothFrames(first, new PipedOutputStream(second));
        BluetoothFrames guest = new BluetoothFrames(second, new PipedOutputStream(first));
        CountDownLatch ready = new CountDownLatch(2);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Future<?> left = pool.submit(() -> { host.handshake(); ready.countDown(); host.writeLoop(); return null; });
            Future<?> right = pool.submit(() -> { guest.handshake(); ready.countDown(); guest.writeLoop(); return null; });
            check(ready.await(3, TimeUnit.SECONDS));
            String largest = "\"" + "x".repeat(16382) + "\"";
            check(host.enqueue(largest));
            check(guest.read().equals(largest));
            for (int tick = 0; tick < 600; ++tick) {
                String move = "{\"p\":1,\"x\":" + tick + ",\"jump\":true}";
                String sync = "{\"p\":2,\"t\":" + tick + ",\"name\":\"ကိုဇေ ♥ MaK\\n'🎮\"}";
                check(host.enqueue(sync) && guest.enqueue(move));
                check(guest.read().equals(sync) && host.read().equals(move));
            }
            host.stop(true);
            check(guest.read().equals(BluetoothFrames.BYE));
            guest.stop(false);
            left.get(2, TimeUnit.SECONDS);
            right.get(2, TimeUnit.SECONDS);
        } finally {
            pool.shutdownNow();
            first.close();
            second.close();
        }
    }

    public static void main(String[] args) throws Exception {
        limits();
        leave();
        duplex();
        System.out.println("Bluetooth framing: 1,200 ordered duplex packets, 16 KiB, Unicode, leave, version, overflow and malformed frames passed.");
    }
}
