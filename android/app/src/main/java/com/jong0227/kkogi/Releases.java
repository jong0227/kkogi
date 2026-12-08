package com.jong0227.kkogi;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Locale;

/** 공개 깃허브 저장소의 최신 릴리즈를 읽고 APK를 받는다. 로그인이나 열쇠는 필요 없다. */
final class Releases {
    static final class Release {
        String version, notes, url, sha256;
        long size;
    }

    /** 사용자에게 그대로 보여 줄 수 있는 오류. */
    static final class Problem extends IOException {
        Problem(String m) {
            super(m);
        }
    }

    interface Progress {
        void at(int percent);
    }

    private final String latest;

    Releases(String api) {
        latest = api + "/releases/latest";
    }

    Release latest() throws IOException {
        HttpURLConnection c = open(latest, "application/vnd.github+json");
        try {
            check(c.getResponseCode());
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            copy(c.getInputStream(), b, null, 0, null);
            return parse(new String(b.toByteArray(), StandardCharsets.UTF_8));
        } catch (JSONException e) {
            throw new Problem("릴리즈 정보를 읽지 못했습니다.");
        } finally {
            c.disconnect();
        }
    }

    static Release parse(String json) throws JSONException, Problem {
        JSONObject o = new JSONObject(json);
        JSONArray files = o.getJSONArray("assets");
        for (int i = 0; i < files.length(); i++) {
            JSONObject a = files.getJSONObject(i);
            if (!a.getString("name").endsWith(".apk")) continue;
            Release r = new Release();
            r.version = o.getString("tag_name").replaceFirst("^v", "");
            r.notes = o.isNull("body") ? "" : o.optString("body");
            r.url = a.getString("url");
            r.size = a.getLong("size");
            String d = a.isNull("digest") ? "" : a.optString("digest");
            r.sha256 = d.startsWith("sha256:") ? d.substring(7) : "";
            return r;
        }
        throw new Problem("새 릴리즈에 설치 파일이 없습니다.");
    }

    /** 1.10.0이 1.9.0보다 새 버전이 되도록 숫자로 비교한다. */
    static boolean newer(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int p = num(x, i), q = num(y, i);
            if (p != q) return p > q;
        }
        return false;
    }

    private static int num(String[] s, int i) {
        try {
            return i < s.length ? Integer.parseInt(s[i].replaceAll("\\D.*", "")) : 0;
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    void download(Release r, File to, Progress p) throws IOException {
        String url = r.url;
        // 깃허브는 실제 파일이 있는 다른 서버로 넘긴다
        for (int hop = 0; hop < 5; hop++) {
            HttpURLConnection c = open(url, "application/octet-stream");
            try {
                int code = c.getResponseCode();
                if (code >= 301 && code <= 308) {
                    String next = c.getHeaderField("Location");
                    if (next == null) throw new Problem("설치 파일 주소를 받지 못했습니다.");
                    url = new URL(new URL(url), next).toString();
                    continue;
                }
                check(code);
                MessageDigest md;
                try {
                    md = MessageDigest.getInstance("SHA-256");
                } catch (NoSuchAlgorithmException e) {
                    throw new IOException(e);
                }
                long n;
                try (OutputStream o = new FileOutputStream(to)) {
                    n = copy(c.getInputStream(), o, md, r.size, p);
                }
                StringBuilder hex = new StringBuilder();
                for (byte b : md.digest()) hex.append(String.format(Locale.ROOT, "%02x", b));
                if (n != r.size || !r.sha256.isEmpty() && !r.sha256.equalsIgnoreCase(hex.toString())) {
                    to.delete();
                    throw new Problem("파일이 온전히 받아지지 않았습니다. 다시 받아 주세요.");
                }
                return;
            } finally {
                c.disconnect();
            }
        }
        throw new Problem("설치 파일 주소를 찾지 못했습니다.");
    }

    private static HttpURLConnection open(String url, String accept) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(false);
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setRequestProperty("Accept", accept);
        c.setRequestProperty("User-Agent", "kkogi-app");
        return c;
    }

    private static void check(int code) throws Problem {
        if (code == 200) return;
        if (code == 403 || code == 429) throw new Problem("깃허브가 요청을 거절했습니다. 잠시 뒤 다시 확인해 주세요.");
        if (code == 404) throw new Problem("릴리즈를 찾지 못했습니다.");
        throw new Problem("깃허브에서 오류가 났습니다 (" + code + ").");
    }

    private static long copy(InputStream in, OutputStream out, MessageDigest md, long size, Progress p) throws IOException {
        byte[] b = new byte[65536];
        long n = 0;
        int k, last = -1;
        while ((k = in.read(b)) > 0) {
            out.write(b, 0, k);
            if (md != null) md.update(b, 0, k);
            n += k;
            int now = size > 0 ? (int) Math.min(100, n * 100 / size) : 0;
            if (p != null && now != last) p.at(last = now);
        }
        return n;
    }
}
