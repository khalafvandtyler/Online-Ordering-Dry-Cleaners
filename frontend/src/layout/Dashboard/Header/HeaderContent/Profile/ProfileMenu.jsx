import PropTypes from 'prop-types';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import UnlockOutlined from '@ant-design/icons/UnlockOutlined';
import LogoutOutlined from '@ant-design/icons/LogoutOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import { useTranslation } from 'react-i18next';

export default function ProfileMenu({handleProfileButtonClick, handleChangePasswordButtonClick, handleLogoutButtonClick }) {
  const { t } = useTranslation();

  return (
    <List component="nav" sx={{ p: 0, '& .MuiListItemIcon-root': { minWidth: 32 }, '& .MuiListItemText-primary': { typography: 'h6' }}}>
      <ListItemButton onClick={handleProfileButtonClick}>
        <ListItemIcon>
          <UserOutlined />
        </ListItemIcon>
        <ListItemText primary={t("dccove.profile.menu.operator.profile.label")} />
      </ListItemButton>
      <ListItemButton onClick={handleChangePasswordButtonClick}>
        <ListItemIcon>
          <UnlockOutlined />
        </ListItemIcon>
        <ListItemText primary={t("dccove.profile.menu.change.password.label")} />
      </ListItemButton>
      <ListItemButton onClick={handleLogoutButtonClick}>
        <ListItemIcon>
          <LogoutOutlined />
        </ListItemIcon>
        <ListItemText primary={t("dccove.profile.menu.logout.label")} />
      </ListItemButton>
    </List>
  );
}

ProfileMenu.propTypes = { handleProfileButtonClick: PropTypes.func, handleChangePasswordButtonClick: PropTypes.func, handleLogoutButtonClick: PropTypes.func };
