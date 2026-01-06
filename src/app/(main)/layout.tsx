import Header from "@/components/Header";
import FooterWrapper from "@/components/FooterWrapper";
import PageWrapper from "@/components/PageWrapper";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <PageWrapper>{children}</PageWrapper>
      <FooterWrapper />
    </>
  );
}
