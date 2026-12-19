import {LineChartOutlined, StarOutlined } from '@ant-design/icons';

const icons = {
  LineChartOutlined,
  StarOutlined
};

const insights = {
  id: 'insights',
  title: 'dccove.main.drawer.insights.label',
  type: 'group',
  children: [
    {
      id: 'analytics',
      title: 'dccove.main.drawer.analytics.label',
      type: 'item',
      url: '/analytics',
      icon: icons.LineChartOutlined,
      roles: ["ADMIN", "MANAGER"]
    },
    {
      id: 'reviews',
      title: 'dccove.main.drawer.reviews.label',
      type: 'item',
      url: '/reviews',
      icon: icons.StarOutlined,
      roles: ["ADMIN", "MANAGER"]
    }

  ]
};

export default insights;
