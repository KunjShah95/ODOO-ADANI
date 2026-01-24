import './globals.css'

export const metadata = {
  title: 'ECOFlow - Engineering Change Order System',
  description: 'Complete solution for managing engineering change orders efficiently',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
