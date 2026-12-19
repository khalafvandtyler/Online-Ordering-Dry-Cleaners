import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ButtonBase from '@mui/material/ButtonBase';
import CardContent from '@mui/material/CardContent';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

import ProfileMenu from './ProfileMenu';
import Avatar from 'components/extended/Avatar';
import MainCard from 'components/MainCard';
import Transitions from 'components/extended/Transitions';

import authService from '@/api/authService';
import localStorageUtil from '@/utils/localStorageUtil';
import { useTranslation } from 'react-i18next';

export default function Profile() {
  const navigate = useNavigate();
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const operatorRole = localStorage.getItem('dccove_app_operatorRole') || '';
  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const handleLogout = async () => {
    try {
      const payload = { token: localStorage.getItem('dccove_app_token') };
      const response = await authService.logout(payload);
    } catch (error) {
      console.error('Error logging out:', error);
    } finally {
      navigate('/login?lang=' + localStorage.getItem("dccove_app_operatorLocale") || 'en-US');
      localStorageUtil.clearAppLocalStorage();
    }
  };

  const handleProfileButtonClick = () => {
    setOpen(false);
    navigate('/profile');
  };

  const handleChangePasswordButtonClick = () => {
    setOpen(false);
    navigate('/change-password');
  };

  const ellipsisText = {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: 200
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 0.75 }}>
      <ButtonBase
        sx={(theme) => ({
          p: 0.25,
          bgcolor: open ? 'grey.100' : 'transparent',
          borderRadius: 1,
          '&:hover': { bgcolor: 'secondary.lighter' },
          '&:focus-visible': { outline: `2px solid ${theme.palette.secondary.dark}`, outlineOffset: 2 },
          ...theme.applyStyles('dark', { bgcolor: open ? 'background.default' : 'transparent', '&:hover': { bgcolor: 'secondary.light' } })
        })}
        aria-label="open profile"
        ref={anchorRef}
        aria-controls={open ? 'profile-grow' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
      >
        <Stack direction="row" sx={{ gap: 1.25, alignItems: 'center', p: 0.5 }}>
          <Avatar aria-label="profile user" size="sm" >
            {localStorageUtil.getFirstLetterOfOperatorName()}
          </Avatar>
          <Typography variant="subtitle1" sx={{ ...ellipsisText, textTransform: "capitalize" }}>
            {localStorageUtil.getOperatorFirstName()}
          </Typography>
        </Stack>
      </ButtonBase>
      <Popper
        placement="bottom-end"
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        popperOptions={{
          modifiers: [
            {
              name: 'offset',
              options: {
                offset: [0, 9]
              }
            }
          ]
        }}
      >
        {({ TransitionProps }) => (
          <Transitions type="grow" position="top-right" in={open} {...TransitionProps}>
            <Paper sx={(theme) => ({ boxShadow: theme.customShadows.z1, width: 290, minWidth: 240, maxWidth: { xs: 250, md: 290 } })}>
              <ClickAwayListener onClickAway={handleClose}>
                <MainCard elevation={0} border={false} content={false}>
                  <CardContent sx={{ px: 2.5, pt: 3 }}>
                    <Grid container justifyContent="space-between" alignItems="center">
                      <Grid>
                        <Stack direction="row" sx={{ gap: 1.25, alignItems: 'center' }}>
                          <Stack>
                            <Typography variant="h6" sx={ellipsisText}>
                              {localStorageUtil.getOperatorFullName()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" mt={0.5}>
                              {t(`dccove.role.label.${operatorRole.toLowerCase()}`, "")}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Grid>
                    </Grid>
                  </CardContent>

                  <ProfileMenu
                    handleProfileButtonClick={handleProfileButtonClick}
                    handleChangePasswordButtonClick ={handleChangePasswordButtonClick}
                    handleLogoutButtonClick={handleLogout}
                  >
                  </ProfileMenu>
                </MainCard>
              </ClickAwayListener>
            </Paper>
          </Transitions>
        )}
      </Popper>
    </Box>
  );
}
