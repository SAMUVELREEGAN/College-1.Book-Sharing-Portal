import { NavLink, Outlet } from 'react-router-dom';
import Layout from '../../components/Layout';

const links = [
  ['', 'Overview'],
  ['users', 'Users'],
  ['books', 'Books'],
  ['categories', 'Categories'],
  ['borrows', 'Borrows'],
  ['exchanges', 'Exchanges'],
  ['reviews', 'Reviews'],
  ['reports', 'Reports'],
  ['announcements', 'Announcements'],
  ['settings', 'Settings'],
];

export default function AdminLayout() {
  return (
    <Layout>
      <h1>Admin panel</h1>
      <div className="admin-layout">
        <aside className="panel admin-side">
          {links.map(([path, label]) => (
            <NavLink key={label} to={path ? `/admin/${path}` : '/admin'} end={!path}>
              {label}
            </NavLink>
          ))}
        </aside>
        <div>
          <Outlet />
        </div>
      </div>
    </Layout>
  );
}
