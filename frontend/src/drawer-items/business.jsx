import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import { ProductOutlined, UsergroupAddOutlined, BankOutlined } from '@ant-design/icons';
import DiscountOutlinedIcon from '@mui/icons-material/DiscountOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';

const icons = {
  PublicOutlinedIcon,
  StorefrontOutlinedIcon,
  ProductOutlined,
  DiscountOutlinedIcon,
  AccountBalanceWalletOutlinedIcon,
  UsergroupAddOutlined,
  BankOutlined
};

const pages = {
  id: 'business',
  title: 'dccove.main.drawer.business.label',
  type: 'group',
  children: [
    {
      id: 'store',
      title: 'dccove.main.drawer.store.label',
      type: 'item',
      url: '/store-info',
      icon: icons.StorefrontOutlinedIcon,
      roles: ["ADMIN"]
    },
    {
      id: 'website',
      title: 'dccove.main.drawer.website.label',
      type: 'item',
      url: '/website',
      icon: icons.PublicOutlinedIcon,
      roles: ["ADMIN"]
    },
    {
      id: 'items',
      title: 'dccove.main.drawer.items.label',
      type: 'item',
      url: '/items',
      icon: icons.ProductOutlined,
      roles: ["ADMIN"]
    },
    {
      id: 'discounts',
      title: 'dccove.main.drawer.discounts.label',
      type: 'item',
      url: '/discounts',
      icon: icons.DiscountOutlinedIcon,
      roles: ["ADMIN"]
    },
    {
      id: 'operators',
      title: 'dccove.main.drawer.operators.label',
      type: 'item',
      url: '/operators',
      icon: icons.UsergroupAddOutlined,
      roles: ["ADMIN"]
    },
    {
      id: 'payouts',
      title: 'dccove.main.drawer.payouts.label',
      type: 'item',
      url: '/payouts',
      icon: icons.AccountBalanceWalletOutlinedIcon,
      roles: ["ADMIN"]
    },
    {
      id: 'financials',
      title: 'dccove.main.drawer.financials.label',
      type: 'item',
      url: '/financials',
      icon: icons.BankOutlined,
      roles: ["ADMIN"]
    },

  ]
};

export default pages;
