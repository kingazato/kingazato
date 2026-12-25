package com.kut.bozkirefsanesi;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;

/** Yalnız önbellekteki "paylas" klasörünü, yalnız okunur ve yalnız izin verilen uygulamaya açar. */
public final class PaylasProvider extends ContentProvider {
    static final String YETKI = "com.kut.bozkirefsanesi.paylas";

    static File dosya(Context c, String ad) throws IOException {
        File k = new File(c.getCacheDir(), "paylas");
        if (!k.isDirectory() && !k.mkdirs()) throw new IOException("klasör açılamadı");
        return new File(k, temiz(ad));
    }

    static String temiz(String ad) {
        String t = ad == null ? "" : ad.replaceAll("[^A-Za-z0-9._-]", "-").replaceAll("^\\.+", "");
        return t.isEmpty() ? "kut.png" : t;
    }

    static Uri adres(File f) { return new Uri.Builder().scheme("content").authority(YETKI).appendPath(f.getName()).build(); }

    private File bul(Uri u) throws FileNotFoundException {
        try {
            File f = dosya(getContext(), u.getLastPathSegment());
            if (f.isFile()) return f;
        } catch (IOException e) { /* aşağıda */ }
        throw new FileNotFoundException(String.valueOf(u));
    }

    @Override
    public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String kip) throws FileNotFoundException {
        if (!"r".equals(kip)) throw new FileNotFoundException("yalnız okunur");
        return ParcelFileDescriptor.open(bul(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] alan, String s, String[] sa, String sira) {
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        try { File f = bul(u); c.addRow(new Object[]{f.getName(), f.length()}); } catch (FileNotFoundException e) { /* boş */ }
        return c;
    }

    @Override
    public String getType(Uri u) { return Dosyalar.tur(String.valueOf(u.getLastPathSegment())); }

    @Override
    public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }

    @Override
    public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }

    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
