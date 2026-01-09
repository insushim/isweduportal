import Link from 'next/link'

const footerLinks = {
  서비스: [
    { title: 'AI 교육 칼럼', href: '/columns' },
    { title: '커뮤니티', href: '/community' },
    { title: '수업 자료', href: '/resources' },
    { title: 'AI 학급 관리', href: '/ai/classroom' },
  ],
  지원: [
    { title: '도움말', href: '/help' },
    { title: '자주 묻는 질문', href: '/faq' },
    { title: '문의하기', href: '/contact' },
    { title: '공지사항', href: '/notices' },
  ],
  정책: [
    { title: '이용약관', href: '/terms' },
    { title: '개인정보처리방침', href: '/privacy' },
    { title: '환불정책', href: '/refund' },
    { title: '광고문의', href: '/ads' },
  ],
}

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Logo & Description */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500">
                <span className="text-lg font-bold text-white">가</span>
              </div>
              <span className="font-bold text-xl">가온빛</span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground">
              초등학교 선생님을 위한
              <br />
              AI 기반 교육 포털
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              © 2024 가온빛. All rights reserved.
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="mb-4 text-sm font-semibold">{category}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t">
        <div className="container flex flex-col items-center justify-between gap-4 py-6 md:flex-row">
          <p className="text-center text-sm text-muted-foreground">
            가온빛은 교사의 업무 효율성 향상과 학생 교육의 질적 향상을 위해 노력합니다.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:underline"
            >
              이용약관
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:underline"
            >
              개인정보처리방침
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
