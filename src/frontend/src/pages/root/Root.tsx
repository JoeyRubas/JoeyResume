import { Outlet } from '@tanstack/react-router';
import NavigationBar from '../../components/NavigationBar/NavigationBar';

export default function RootPage() {
  return (
    <div className="site">
      <NavigationBar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
