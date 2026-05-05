import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

export default function HomePage(): JSX.Element {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="container py-20">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{APP_NAME}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Hỗ trợ trưởng bộ môn, hội đồng đánh giá CTĐT và đội kiểm định đánh giá đề cương học phần
          một cách nhanh, nhất quán và có cấu trúc bằng AI.
        </p>
        <div className="mt-8 flex gap-3">
          <Button asChild size="lg">
            <Link href="/login">Đăng nhập với Google</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/dashboard">Đến dashboard</Link>
          </Button>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <Feature
            title="Phân tích theo rubric chuẩn"
            desc="6 tiêu chí AUN-QA / CDIO mặc định, có thể tùy chỉnh trong Settings."
          />
          <Feature
            title="Báo cáo trực quan"
            desc="Radar chart + nhận xét chi tiết từng phần, gợi ý cải thiện cụ thể."
          />
          <Feature
            title="Xuất PDF + lưu lịch sử"
            desc="Lưu mọi phiên đánh giá, so sánh các phiên bản đề cương theo thời gian."
          />
        </div>
      </div>
    </main>
  );
}

function Feature({ title, desc }: { title: string; desc: string }): JSX.Element {
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
