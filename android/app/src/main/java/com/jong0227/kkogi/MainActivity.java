package com.jong0227.kkogi;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;

import androidx.activity.ComponentActivity;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

/** 앱 안에 담은 웹 화면을 띄운다. 기록과 사진은 이 앱의 저장 공간(IndexedDB)에 남는다. */
public class MainActivity extends ComponentActivity {
    // 웹 코드는 주소가 localhost이면 기기 안 저장소를 쓴다. 바꾸면 기존 기록을 못 읽는다
    private static final String HOST = "localhost";
    private static final String HOME = "https://" + HOST + "/index.html";

    private WebView web;
    private Updater updater;
    private ValueCallback<Uri[]> waiting;
    private File shot;
    private ActivityResultLauncher<Intent> picker;

    @Override
    protected void onCreate(Bundle state) {
        EdgeToEdge.enable(this, SystemBarStyle.dark(0));
        super.onCreate(state);
        picker = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(),
                r -> finishPick(r.getResultCode() == RESULT_OK, r.getData()));

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(getColor(R.color.tray));
        View top = new View(this);
        top.setBackgroundColor(getColor(R.color.red));
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        root.addView(top, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0));
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        setContentView(root);
        // 상태 표시줄, 내비게이션 막대, 키보드에 화면이 가리지 않게 한다
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, all) -> {
            Insets i = all.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            top.getLayoutParams().height = i.top;
            top.requestLayout();
            v.setPadding(i.left, 0, i.right, i.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setUserAgentString(s.getUserAgentString() + " KkogiApp");

        WebViewAssetLoader.AssetsPathHandler assets = new WebViewAssetLoader.AssetsPathHandler(this);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder().setDomain(HOST)
                .addPathHandler("/", path -> assets.handle("www/" + path)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame() || HOST.equals(r.getUrl().getHost())) return false;
                String scheme = r.getUrl().getScheme();
                // 유튜브 같은 바깥 링크는 그 앱이나 브라우저로 연다
                if ("https".equals(scheme) || "http".equals(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
                    } catch (ActivityNotFoundException ignored) {
                    }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (waiting != null) waiting.onReceiveValue(null);
                waiting = cb;
                return pick(p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                // 기록 창이 열려 있으면 그 창만 닫는다
                web.evaluateJavascript("(()=>{if(!document.querySelector('dialog[open]'))return false;"
                        + "document.getElementById('cancel').click();return true})()", closed -> {
                    if ("true".equals(closed)) return;
                    if (web.canGoBack()) web.goBack();
                    else moveTaskToBack(true);
                });
            }
        });

        updater = new Updater(this, "https://" + HOST, web);
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }

    /** 갤러리와 카메라 가운데 고르게 한다. */
    private boolean pick(boolean many) {
        Intent get = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, many);
        Intent choose = Intent.createChooser(get, getString(R.string.pick));
        File dir = new File(getCacheDir(), "shots");
        shot = null;
        if (dir.isDirectory() || dir.mkdirs()) {
            shot = new File(dir, System.currentTimeMillis() + ".jpg");
            Uri to = FileProvider.getUriForFile(this, getPackageName() + ".files", shot);
            Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, to)
                    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            cam.setClipData(ClipData.newRawUri("", to));
            choose.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
        }
        try {
            picker.launch(choose);
            return true;
        } catch (ActivityNotFoundException e) {
            waiting = null;
            return false;
        }
    }

    private void finishPick(boolean ok, Intent data) {
        if (waiting == null) return;
        List<Uri> got = new ArrayList<>();
        if (ok) {
            if (data != null && data.getClipData() != null) {
                for (int i = 0; i < data.getClipData().getItemCount(); i++) {
                    Uri u = data.getClipData().getItemAt(i).getUri();
                    if (u != null) got.add(u);
                }
            } else if (data != null && data.getData() != null) {
                got.add(data.getData());
            }
            // 카메라는 사진을 돌려주지 않고 미리 정한 파일에 저장한다
            if (shot != null && shot.length() > 0) {
                got.clear();
                got.add(FileProvider.getUriForFile(this, getPackageName() + ".files", shot));
            }
        }
        waiting.onReceiveValue(got.isEmpty() ? null : got.toArray(new Uri[0]));
        waiting = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        // 카메라로 찍어 잠시 둔 사진을 지운다. 기록에 넣은 사진은 따로 저장돼 있다
        File[] old = new File(getCacheDir(), "shots").listFiles();
        if (isFinishing() && old != null) for (File f : old) f.delete();
        updater.close();
        web.destroy();
        super.onDestroy();
    }
}
