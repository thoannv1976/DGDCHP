# Đánh giá đề cương học phần (DGDCHP)

App đánh giá đề cương học phần đại học bằng AI, dành cho trưởng bộ môn, hội đồng đánh giá CTĐT, đội kiểm định.

## Stack

- **Frontend + Backend**: Next.js 14 (App Router, TypeScript strict)
- **Database**: Firestore (qua Firebase Admin SDK ở server)
- **Auth**: Firebase Auth (Google sign-in)
- **AI**: Anthropic Claude (model `claude-sonnet-4-5`)
- **Hosting**: Firebase App Hosting
- **Styling**: Tailwind CSS + shadcn-style UI primitives
- **File parsing**: `mammoth` (DOCX), `pdf-parse` (PDF) — chạy server-side
- **Bảo mật**: Firebase App Check (reCAPTCHA v3), Firestore Rules, Storage Rules, rate limit per-user

## Cấu trúc

```
src/
├── app/
│   ├── (app)/           # routes yêu cầu đăng nhập
│   │   ├── dashboard/
│   │   ├── upload/
│   │   ├── evaluations/[id]/{,compare}
│   │   └── settings/rubric/   (admin only)
│   ├── api/
│   │   ├── auth/session/      # tạo / xoá session cookie
│   │   ├── evaluations/       # POST upload+đánh giá, GET list
│   │   ├── evaluations/[id]/  # GET, DELETE, /pdf
│   │   ├── evaluations/group/[groupId]/   # so sánh phiên bản
│   │   └── rubrics/           # GET active, PUT (admin)
│   ├── login/, page.tsx (landing), layout.tsx
├── components/
├── lib/
│   ├── firebase/   (admin / client / auth-server)
│   ├── claude/     (client / evaluate)
│   ├── prompts/    (system + rubric-prompt)
│   ├── parsers/    (docx / pdf / dispatch)
│   ├── schemas/    (zod: rubric / evaluation / upload)
│   ├── rubric/     (default + repository)
│   ├── evaluations/repository.ts
│   ├── rate-limit.ts, storage.ts, pdf-export.tsx, constants.ts
fixtures/sample-syllabus.txt        # đề cương mẫu để demo
firestore.rules, storage.rules, firestore.indexes.json
firebase.json, apphosting.yaml
```

## Biến môi trường

Sao chép `.env.example` thành `.env.local` (hoặc cấu hình trong Firebase App Hosting).

| Biến | Bắt buộc | Mô tả |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | API key Anthropic, **chỉ server-side** |
| `FIREBASE_PROJECT_ID` | ✅ | Project ID Firebase |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | ⚠️ | JSON một dòng của service account (dev). Production trên App Hosting có thể dùng ADC + secrets. |
| `FIREBASE_STORAGE_BUCKET` | ✅ | Tên bucket Storage |
| `NEXT_PUBLIC_FIREBASE_*` | ✅ | Cấu hình Firebase Web SDK (client) |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | ✅ | reCAPTCHA v3 site key cho App Check |

## Setup local

```bash
npm install
cp .env.example .env.local   # rồi điền giá trị
npm run dev
```

Để chạy emulator Firestore/Auth/Storage:

```bash
npm run emulators
```

Test rules bằng emulator:

```bash
firebase emulators:exec --only firestore "echo 'rules loaded'"
```

## Build & deploy

```bash
npm run typecheck
npm run build
firebase deploy --only firestore:rules,storage:rules,firestore:indexes
firebase deploy --only apphosting
```

Lưu ý:

- Cấu hình các secret `anthropic-api-key`, `firebase-service-account` trong Google Secret Manager, đã reference trong `apphosting.yaml`.
- Bật **Firebase App Check** với provider reCAPTCHA v3 cho cả Firestore và Storage.
- Cấp role admin bằng custom claim:
  ```bash
  firebase auth:set-custom-claims --uid <UID> '{"role":"admin"}'
  ```
  hoặc dùng Admin SDK script.

## Bảo mật

1. `ANTHROPIC_API_KEY` chỉ dùng ở server (`src/lib/claude/*.ts`, các route `app/api/**`). Không nằm trong file `'use client'`.
2. `firestore.rules`: user chỉ đọc/ghi document có `ownerId == request.auth.uid`. Collection `rubrics` chỉ admin (`request.auth.token.role == 'admin'`) ghi được.
3. Rate limit: 10 đánh giá/phút, 100 đánh giá/ngày/user — kiểm tra atomic bằng Firestore transaction.
4. Firebase App Check: khởi tạo ở `lib/firebase/client.ts`, bắt buộc khi gọi Firestore từ client.
5. File upload: validate MIME server-side, giới hạn 10MB, lưu vào `syllabi/{uid}/...` (Storage Rules cho phép owner đọc, ghi qua Admin SDK).
6. `.env*` đã ở `.gitignore`. Xem `.env.example` để biết biến cần thiết.

## Demo / fixture

`fixtures/sample-syllabus.txt` là đề cương mẫu. Để demo nhanh, có thể convert sang DOCX (ví dụ bằng `pandoc fixtures/sample-syllabus.txt -o fixtures/sample-syllabus.docx`) rồi upload qua trang `/upload`.

## Definition of done

- [x] `npm run build` pass không warning TypeScript.
- [x] `firestore.rules` viết và có thể test bằng emulator.
- [x] README.md hướng dẫn setup env, deploy.
- [x] Có ít nhất 1 đề cương mẫu trong `fixtures/`.
- [x] Không còn TODO/FIXME trong code.
