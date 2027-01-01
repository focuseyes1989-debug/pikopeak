package com.pikopeak.game;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.ProtocolException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ArrayBlockingQueue;

/** Duplex stream framing. One reader, one writer, and a nonblocking WebView producer. */
final class BluetoothFrames {
    private static final int MAGIC = 0x50494B4F; // PIKO
    private static final int VERSION = 2; // Rejoin protocol. Reject v2.13 before starting a game.
    private static final int MAX_BYTES = 16 * 1024;
    static final String BYE = "[\"bye\"]";
    private static final byte[] STOP = new byte[0];
    private static final byte[] LEAVE = BYE.getBytes(StandardCharsets.UTF_8);
    private final DataInputStream input;
    private final DataOutputStream output;
    private final ArrayBlockingQueue<byte[]> outgoing = new ArrayBlockingQueue<>(64);
    private boolean stopped;

    BluetoothFrames(InputStream input, OutputStream output) {
        this.input = new DataInputStream(new BufferedInputStream(input));
        this.output = new DataOutputStream(new BufferedOutputStream(output));
    }

    void handshake() throws IOException {
        output.writeInt(MAGIC);
        output.writeShort(VERSION);
        output.flush();
        if (input.readInt() != MAGIC || input.readUnsignedShort() != VERSION) {
            throw new ProtocolException("Incompatible game version");
        }
    }

    synchronized boolean enqueue(String json) {
        if (stopped || json == null || json.isEmpty() || json.length() > MAX_BYTES) return false;
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        return bytes.length <= MAX_BYTES && outgoing.offer(bytes);
    }

    void writeLoop() throws IOException, InterruptedException {
        for (;;) {
            byte[] bytes = outgoing.take();
            if (bytes == STOP) return;
            output.writeShort(bytes.length);
            output.write(bytes);
            output.flush();
            if (bytes == LEAVE) return;
        }
    }

    synchronized void stop(boolean leave) {
        if (stopped) return;
        stopped = true;
        outgoing.clear();
        outgoing.offer(leave ? LEAVE : STOP);
    }

    String read() throws IOException {
        int length = input.readUnsignedShort();
        if (length == 0 || length > MAX_BYTES) throw new ProtocolException("Invalid frame size");
        byte[] bytes = new byte[length];
        input.readFully(bytes);
        return new String(bytes, StandardCharsets.UTF_8);
    }
}
