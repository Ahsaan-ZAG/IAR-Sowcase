import '@fontsource-variable/archivo/standard.css';
import './globals.css';

export const metadata = {
  title: 'Bayline — The Motor Gallery',
  description: 'An independent digital showroom. Seven cars, one roof.',
};

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
