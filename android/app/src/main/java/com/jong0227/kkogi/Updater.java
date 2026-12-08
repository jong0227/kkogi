package com.jong0227.kkogi;

import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.WebView;

import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.ContextCompat;
import androidx.core.content.IntentCompat;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** 웹 화면(update.js)과 말을 주고받으며 새 버전을 확인하고 설치한다. */
final class Updater {
    private static final String API = "https://api.github.com/repos/jong0227/kkogi";
    private static final String DONE = "com.jong0227.kkogi.INSTALL";

    private final ComponentActivity act;
    private final SharedPreferences secret;
    private final Releases releases = new Releases(API);
    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private final ActivityResultLauncher<Intent> allow;
    private final BroadcastReceiver result = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            installed(i);
        }
    };
    private JavaScriptReplyProxy page;
    private Releases.Release found;
    private boolean busy;

    Updater(ComponentActivity act, String origin, WebView web) {
        this.act = act;
        // 열쇠가 든 이 파일은 백업에서 뺀다 (res/xml/backup*.xml)
        secret = act.getSharedPreferences("secret", Context.MODE_PRIVATE);
        allow = act.registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), r -> {
            if (act.getPackageManager().canRequestPackageInstalls()) install();
            else error("설치를 허용해야 업데이트할 수 있습니다.", false);
        });
        ContextCompat.registerReceiver(act, result, new IntentFilter(DONE), ContextCompat.RECEIVER_NOT_EXPORTED);
        // 앱 안의 화면만 말을 걸 수 있다. 유튜브 같은 바깥 화면에는 보이지 않는다
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "kkogiApp", Collections.singleton(origin),
                    (v, m, from, main, reply) -> {
                        if (!main || m.getData() == null) return;
                        page = reply;
                        try {
                            hear(new JSONObject(m.getData()));
                        } catch (JSONException ignored) {
                        }
                    });
        }
    }

    void close() {
        act.unregisterReceiver(result);
        work.shutdownNow();
        page = null;
    }

    private void hear(JSONObject m) throws JSONException {
        switch (m.getString("t")) {
            case "hello":
                state();
                break;
            case "key":
                // 붙여 넣을 때 섞인 빈칸과 줄바꿈을 없앤다
                String k = m.getString("v").replaceAll("[^A-Za-z0-9_]", "");
                if (k.isEmpty()) secret.edit().remove("key").apply();
                else secret.edit().putString("key", k).apply();
                found = null;
                state();
                break;
            case "check":
                check();
                break;
            case "install":
                install();
                break;
        }
    }

    private void state() {
        say("state", "version", version(), "key", secret.contains("key"));
    }

    private String version() {
        try {
            return act.getPackageManager().getPackageInfo(act.getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "0";
        }
    }

    private void check() {
        String key = secret.getString("key", null);
        if (key == null || busy) return;
        busy = true;
        work.execute(() -> {
            try {
                Releases.Release r = releases.latest(key);
                boolean yes = Releases.newer(r.version, version());
                ui(() -> {
                    found = yes ? r : null;
                    if (yes) say("new", "version", r.version, "notes", r.notes, "size", r.size);
                    else say("none");
                });
            } catch (IOException e) {
                fail(e);
            } finally {
                ui(() -> busy = false);
            }
        });
    }

    private void install() {
        String key = secret.getString("key", null);
        Releases.Release r = found;
        if (key == null || r == null || busy) return;
        if (!act.getPackageManager().canRequestPackageInstalls()) {
            say("allow");
            try {
                allow.launch(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + act.getPackageName())));
            } catch (ActivityNotFoundException e) {
                error("폰 설정에서 꼬기꼬기의 '출처를 알 수 없는 앱 설치'를 허용해 주세요.", false);
            }
            return;
        }
        busy = true;
        say("progress", "p", 0);
        work.execute(() -> {
            File apk = new File(act.getCacheDir(), "update.apk");
            try {
                releases.download(r, key, apk, p -> ui(() -> say("progress", "p", p)));
                ui(() -> say("installing"));
                hand(apk);
            } catch (IOException | RuntimeException e) {
                fail(e);
            } finally {
                apk.delete();
                ui(() -> busy = false);
            }
        });
    }

    /** 안드로이드 설치기에 넘긴다. 서명이 다른 파일은 안드로이드가 거절한다. */
    private void hand(File apk) throws IOException {
        PackageInstaller pi = act.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(
                PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(act.getPackageName());
        // 안드로이드 12부터는 이 앱이 직접 설치한 적이 있으면 묻지 않고 설치할 수 있다
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S)
            p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new FileInputStream(apk);
                 OutputStream out = s.openWrite("kkogi.apk", 0, apk.length())) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
                s.fsync(out);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT
                    | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(act, id,
                    new Intent(DONE).setPackage(act.getPackageName()), flags).getIntentSender());
        } catch (IOException | RuntimeException e) {
            try {
                pi.abandonSession(id);
            } catch (RuntimeException ignored) {
            }
            throw e;
        }
    }

    private void installed(Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = IntentCompat.getParcelableExtra(i, Intent.EXTRA_INTENT, Intent.class);
            if (ask != null) act.startActivity(ask);
        } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) {
            error("설치를 취소했습니다.", false);
        } else if (st == PackageInstaller.STATUS_FAILURE_STORAGE) {
            error("폰 저장 공간이 부족합니다.", false);
        } else if (st != PackageInstaller.STATUS_SUCCESS) {
            error("설치하지 못했습니다 (" + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) + ").", false);
        }
    }

    private void fail(Exception e) {
        boolean known = e instanceof Releases.Problem;
        String m = known ? e.getMessage() : e instanceof IOException
                ? "인터넷에 연결하지 못했습니다. 연결을 확인하고 다시 눌러 주세요." : "설치를 시작하지 못했습니다.";
        ui(() -> error(m, known && ((Releases.Problem) e).badKey));
    }

    private void error(String m, boolean badKey) {
        say("error", "m", m, "badKey", badKey);
    }

    private void ui(Runnable r) {
        act.runOnUiThread(r);
    }

    private void say(String t, Object... kv) {
        if (page == null) return;
        try {
            JSONObject o = new JSONObject().put("t", t);
            for (int i = 0; i < kv.length; i += 2) o.put((String) kv[i], kv[i + 1]);
            page.postMessage(o.toString());
        } catch (JSONException ignored) {
        }
    }
}
