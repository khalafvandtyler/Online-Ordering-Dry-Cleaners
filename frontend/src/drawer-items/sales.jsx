import { DashboardOutlined, BookOutlined } from '@ant-design/icons';
const icons = {
  DashboardOutlined,
  BookOutlined
};

const sales = {
  id: 'sales',
  title: 'dccove.main.drawer.sales.label',
  type: 'group',
  children: [
    {
      id: 'dashboard',
      title: 'dccove.main.drawer.dashboard.label',
      type: 'item',
      url: '/dashboard',
      icon: icons.DashboardOutlined,
      roles: ["ADMIN", "MANAGER", "STAFF"]
    },
    {
      id: 'orders',
      title: 'dccove.main.drawer.orders.label',
      type: 'item',
      url: '/orders',
      icon: icons.BookOutlined,
      roles: ["ADMIN", "MANAGER", "STAFF"]
    }
  ]
};

export default sales;
