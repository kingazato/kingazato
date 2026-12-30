# Kaynak denetimi

Tanımsız değişken arar (`no-undef`). V60'ta bir satır, önündeki açıklamanın içinde kalıp etkisizleşmişti; sınama aracının aynı adlı yardımcısı bunu gizledi. Her sürümden önce çalıştırılır, hata sayısı 0 olmalıdır.

ESLint ve `globals` oyunun bağımlılığı değildir: ayrı bir klasöre `npm i eslint globals` ile kurulur, `eslint.config.mjs` ve `src` kopyası oraya konur, `npx eslint src --no-inline-config` çalıştırılır.
