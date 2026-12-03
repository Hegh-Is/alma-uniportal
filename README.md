# ALMA — ՀՀ բուհերի միասնական թվային ուղեցույց

Պորտալ՝ Հայաստանի բարձրագույն ուսումնական հաստատությունների և կրթական ծրագրերի որոնման ու համեմատման համար։

## Հրապարակված կայք

https://hegh-is.github.io/alma-uniportal/

Կայքի ստատիկ տարբերակը հրապարակվում է GitHub Pages-ում `export-package/` պանակից։
Backend-ը նախատեսված է Render-ի, գրանցումն ու տվյալների բազան՝ Supabase-ի, իսկ փոստային ուղարկումը՝ Resend-ի համար։

## Գործարկում

Պահանջվում է Node.js։ Կախվածությունները տեղադրելուց հետո գործարկեք՝

```powershell
npm install
npm run dev
```

Տեղային սերվերը հասանելի կլինի `http://localhost:3000` հասցեով։

## Production build

```powershell
npm run build
```

## Միջավայրի կարգավորումներ

Տեղային կարգավորումները պահեք `.env` ֆայլում՝ `.env.example`-ի օրինակով։ Գաղտնի բանալիները մի ավելացրեք Git-ում. `.env` ֆայլերն անտեսվում են `.gitignore`-ում։

`export-package/` պանակը ներառում է կայքի ստատիկ տարբերակը՝ իր HTML, CSS, JavaScript և պատկերներով։

## Առցանց գրանցում և email ծանուցումներ

GitHub Pages-ը չի գործարկում backend։ Գրանցումը, հաստատված հաշիվը, տարբեր սարքերում ընտրյալների պահպանումը և email ծանուցումները միացնելու համար՝

1. Supabase-ում ստեղծեք նախագիծ և SQL Editor-ում գործարկեք [`supabase/schema.sql`](./supabase/schema.sql) բովանդակությունը։
2. Supabase Auth-ի SMTP կարգավորումներում ավելացրեք Resend-ի SMTP տվյալները։ Supabase-ի URL Configuration-ում `Site URL` և թույլատրելի redirect URL սահմանեք `https://hegh-is.github.io/alma-uniportal/`։
3. Render-ում ստեղծեք Blueprint-ը՝ ընտրելով այս repository-ի [`render.yaml`](./render.yaml) ֆայլը։ Render-ում գաղտնի միջավայրի փոփոխականներով սահմանեք Supabase-ի URL-ը, anon և service-role բանալիները, Resend API բանալին ու հաստատված sender հասցեն, երկար պատահական `PORTAL_CRON_SECRET`-ը և, ըստ ցանկության, Gemini բանալին։ Service-role և API բանալիները երբեք մի տեղադրեք frontend-ում կամ Git-ում։
4. Ստուգեք Render-ի `/api/health` հասցեն։ Եթե Render-ը այլ public URL է հատկացնում, թարմացրեք [`export-package/js/config.js`](./export-package/js/config.js)-ի API հասցեն և push արեք փոփոխությունը՝ GitHub Pages-ը թարմացնելու համար։
5. GitHub repository-ի Actions secrets-ում ավելացրեք `PORTAL_API_URL` (Render-ի առանց վերջի `/` հասցեն) և նույն `PORTAL_CRON_SECRET`-ը։ `Send saved-program notifications` workflow-ն օրական մեկ անգամ ուղարկում է չուղարկված՝ պահպանված ծրագրերին համապատասխան փոփոխությունները։

Գրանցվող օգտատերը պետք է հաստատի email հղումը՝ մինչև սերվերային պրոֆիլն ու ծանուցումները ակտիվանան։ Ծանուցումները ուղարկվում են միայն այն ծրագրերի համար, որոնք առկա են `CHANGE_ALERTS` տվյալներում և օգտատերը պահել է։
