package com.kut.bozkirefsanesi;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Oyunun dosyalarını uygulamanın içinden verir. Adres Google'ın bu iş için ayırdığı, internette karşılığı olmayan addır;
 * böylece oyun "güvenli sayfa" sayılır ve kaydı kalıcı olur. Başka her adres boş yanıt alır: dışarıya istek çıkmaz.
 */
final class Dosyalar {
    static final String HOST = "appassets.androidplatform.net";
    private final AssetManager assets;

    Dosyalar(AssetManager a) { assets = a; }

    WebResourceResponse ver(Uri u) {
        String yol = u.getPath();
        if (HOST.equals(u.getHost()) && yol != null && yol.startsWith("/oyun/") && !yol.contains("..")) {
            try {
                return yanit(tur(yol), 200, "OK", assets.open(yol.substring(1), AssetManager.ACCESS_STREAMING));
            } catch (IOException e) { /* yok: aşağıda 404 */ }
        }
        return yanit("text/plain", 404, "Not Found", new ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse yanit(String tur, int kod, String ad, InputStream i) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        h.put("X-Content-Type-Options", "nosniff");
        boolean yazi = tur.startsWith("text/") || tur.endsWith("json") || tur.endsWith("svg+xml");
        return new WebResourceResponse(tur, yazi ? "utf-8" : null, kod, ad, h, i);
    }

    static String tur(String yol) {
        switch (yol.substring(yol.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "wasm": return "application/wasm";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": return "image/jpeg";
            case "svg": return "image/svg+xml";
            case "woff2": return "font/woff2";
            case "ogg": return "audio/ogg";
            case "glb": return "model/gltf-binary";
            default: return "application/octet-stream";
        }
    }
}
