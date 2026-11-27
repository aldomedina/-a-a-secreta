import "./style.css";

export const metadata = {
  title: "Amerme secreto",
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return (
    <html lang="es-CL">
      <body>{children}</body>
    </html>
  );
}
