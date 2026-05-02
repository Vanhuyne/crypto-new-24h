# Finance & Crypto News VN — Design Spec

**Date:** 2026-05-01  
**Status:** Approved  

---

## Overview

Website tin tức tài chính và crypto dành cho người Việt Nam không đọc được tiếng Anh. Hệ thống tự động crawl tin từ các nguồn lớn quốc tế, dùng AI dịch sang tiếng Việt, đưa vào hàng đợi cho editor review trước khi publish. Kết hợp với dashboard tín hiệu thị trường (Fear & Greed Index, giá coin).

**Mục tiêu monetization:** Display ads (Google AdSense).  
**Chi phí vận hành:** $0/tháng ở giai đoạn đầu.

---

## Stack

| Thành phần | Công cụ | Chi phí |
|---|---|---|
| Frontend + Backend | Next.js 14 (App Router) | Free |
| Hosting | Vercel Hobby | Free |
| Database + Auth | Supabase (PostgreSQL) | Free (500MB) |
| Cron scheduler | GitHub Actions | Free (public repo) |
| AI dịch thuật | Google Translate API | Free (500k ký tự/tháng) |
| Dữ liệu crypto | CoinGecko API | Free (30 req/phút) |
| Fear & Greed | Alternative.me API | Free |
| Thông báo editor | Telegram Bot API | Free |

---

## Kiến trúc

```
GitHub Actions (Cron mỗi 1 giờ)
        │
        ▼
Crawl RSS (CoinDesk, CoinTelegraph, Decrypt)
        │
        ▼
Google Translate API → dịch title + content
        │
        ▼
Supabase → lưu article (status: pending)
        │
        ▼
Telegram Bot → thông báo editor
        │
        ▼
Editor vào /admin → review → publish
        │
        ▼
Next.js public pages → hiển thị bài đã publish
        │
        ▼
Vercel (hosting)
```

---

## Database Schema

### Bảng `articles`

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid | Primary key |
| title_en | text | Tiêu đề gốc tiếng Anh |
| title_vi | text | Tiêu đề dịch tiếng Việt |
| content_en | text | Nội dung gốc |
| content_vi | text | Nội dung dịch |
| summary_vi | text | Tóm tắt ~100 từ tiếng Việt |
| source_url | text | URL bài gốc (unique) |
| source_name | text | CoinDesk / CoinTelegraph / Decrypt |
| slug | text | URL-friendly slug tiếng Việt |
| thumbnail | text | URL ảnh đại diện |
| status | enum | pending / published / rejected |
| translated_at | timestamp | Thời điểm AI dịch xong |
| published_at | timestamp | Thời điểm editor publish |
| created_at | timestamp | Thời điểm crawl được |

### Bảng `market_snapshots`

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid | Primary key |
| fear_greed | integer | 0–100 |
| fear_greed_label | text | Extreme Fear / Fear / Neutral / Greed / Extreme Greed |
| btc_price | numeric | Giá BTC (USD) |
| eth_price | numeric | Giá ETH (USD) |
| btc_dominance | numeric | BTC dominance (%) |
| total_market_cap | numeric | Tổng vốn hóa thị trường |
| recorded_at | timestamp | Thời điểm snapshot |

---

## Luồng tự động crawl & dịch

GitHub Actions chạy theo cron `0 * * * *` (mỗi đầu giờ):

1. Fetch RSS từ CoinDesk, CoinTelegraph, Decrypt
2. Lọc bài mới theo `source_url` (chưa tồn tại trong DB)
3. Gọi Google Translate API để dịch `title` và `content`
4. Tạo `summary_vi` từ 3 đoạn đầu của bản dịch
5. Lưu vào Supabase với `status = pending`
6. Gửi tin nhắn Telegram cho editor: tiêu đề + link `/admin/articles/[id]`

GitHub Actions gọi Next.js API Route (`/api/cron/crawl`) qua HTTPS với secret key để bảo vệ endpoint.

---

## Admin Panel (`/admin`)

Bảo vệ bằng Supabase Auth — chỉ email được whitelist mới truy cập được.

| Route | Chức năng |
|---|---|
| `/admin` | Redirect đến `/admin/articles` |
| `/admin/articles` | Danh sách bài pending, sắp xếp mới nhất trước |
| `/admin/articles/[id]` | Xem bản dịch AI, chỉnh sửa title/content, publish hoặc reject |
| `/admin/market` | Xem lịch sử market snapshots |

Editor workflow:
1. Nhận thông báo Telegram
2. Vào `/admin/articles/[id]`
3. Đọc bản dịch, chỉnh sửa nếu cần
4. Bấm **Publish** → `status` chuyển thành `published`, bài hiện trên site

---

## Trang Public

| Route | Nội dung |
|---|---|
| `/` | Fear & Greed widget, BTC/ETH price, 10 bài mới nhất |
| `/tin-tuc` | Danh sách tất cả bài đã publish, phân trang |
| `/tin-tuc/[slug]` | Nội dung bài đầy đủ + link nguồn gốc |
| `/thi-truong` | Fear & Greed Index, lịch sử 30 ngày, top coin giá |

---

## Giới hạn free tier & xử lý

| Giới hạn | Giải pháp |
|---|---|
| Google Translate 500k ký tự/tháng | Chỉ dịch title + tóm tắt nếu gần hết quota; dùng bản full khi còn quota |
| Supabase 500MB | Mỗi bài ~5-10KB → đủ cho ~50,000–100,000 bài |
| CoinGecko 30 req/phút | Cache market data trong Supabase, cập nhật mỗi 15 phút |
| Vercel Hobby bandwidth 100GB | Đủ cho ~1-2 triệu pageviews/tháng |

---

## Không nằm trong scope (giai đoạn đầu)

- User authentication cho người đọc
- Bình luận
- Search nâng cao
- Affiliate links
- Newsletter
- Mobile app
