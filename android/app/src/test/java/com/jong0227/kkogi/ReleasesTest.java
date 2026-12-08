package com.jong0227.kkogi;

import static org.junit.Assert.*;

import okhttp3.mockwebserver.Dispatcher;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.RecordedRequest;
import okio.Buffer;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;

import java.io.File;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;

public class ReleasesTest {
    private final MockWebServer api = new MockWebServer(), cdn = new MockWebServer();
    private final byte[] apk = new byte[300000];
    private String cdnAuth = "unset", sha;
    private int status = 200;
    private Releases rel;

    @Before
    public void up() throws Exception {
        for (int i = 0; i < apk.length; i++) apk[i] = (byte) (i * 31);
        StringBuilder h = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(apk)) h.append(String.format("%02x", b));
        sha = h.toString();
        cdn.setDispatcher(new Dispatcher() {
            @Override
            public MockResponse dispatch(RecordedRequest q) {
                cdnAuth = q.getHeader("Authorization");
                return new MockResponse().setBody(new Buffer().write(apk));
            }
        });
        cdn.start();
        api.start();
        String base = "http://127.0.0.1:" + api.getPort();
        String json = "{\"tag_name\":\"v1.10.0\",\"body\":\"새 기능\",\"assets\":[{\"name\":\"a.txt\"},{\"name\":\"kkogi.apk\",\"url\":\""
                + base + "/asset\",\"size\":" + apk.length + ",\"digest\":\"sha256:" + sha + "\"}]}";
        api.setDispatcher(new Dispatcher() {
            @Override
            public MockResponse dispatch(RecordedRequest q) {
                boolean ok = "Bearer good".equals(q.getHeader("Authorization"));
                if (q.getPath().equals("/asset")) return new MockResponse().setResponseCode(ok ? 302 : 404)
                        .setHeader("Location", "http://127.0.0.1:" + cdn.getPort() + "/f");
                return new MockResponse().setResponseCode(ok ? status : 401).setBody(json);
            }
        });
        rel = new Releases(base);
    }

    @After
    public void down() throws Exception {
        api.shutdown();
        cdn.shutdown();
    }

    @Test
    public void comparesNumbersNotText() {
        assertTrue(Releases.newer("1.10.0", "1.9.0"));
        assertTrue(Releases.newer("1.1", "1.0.9"));
        assertTrue(Releases.newer("2.0.0", "1.9.9"));
        assertFalse(Releases.newer("1.1.0", "1.1.0"));
        assertFalse(Releases.newer("1.1", "1.1.0"));
        assertFalse(Releases.newer("1.0.0", "1.1.0"));
    }

    @Test
    public void downloadsAndKeepsKeyAwayFromFileServer() throws Exception {
        Releases.Release r = rel.latest("good");
        assertEquals("1.10.0", r.version);
        assertEquals("새 기능", r.notes);
        File f = File.createTempFile("kkogi", ".apk");
        List<Integer> p = new ArrayList<>();
        rel.download(r, "good", f, p::add);
        assertArrayEquals(apk, Files.readAllBytes(f.toPath()));
        assertNull(cdnAuth);
        assertEquals(100, (int) p.get(p.size() - 1));
        f.delete();
    }

    @Test
    public void refusesDamagedFile() throws Exception {
        Releases.Release r = rel.latest("good");
        apk[5]++;
        File f = File.createTempFile("kkogi", ".apk");
        assertThrows(Releases.Problem.class, () -> rel.download(r, "good", f, null));
        assertFalse(f.exists());
    }

    @Test
    public void saysWhenKeyIsBad() {
        assertTrue(assertThrows(Releases.Problem.class, () -> rel.latest("bad")).badKey);
        status = 404;
        assertTrue(assertThrows(Releases.Problem.class, () -> rel.latest("good")).badKey);
        status = 500;
        assertFalse(assertThrows(Releases.Problem.class, () -> rel.latest("good")).badKey);
    }
}
