import { List, ListItem, ListItemText, Typography } from "@mui/material";
import addressUtil from "@/utils/addressUtil";
import { useTranslation } from 'react-i18next';
import phoneUtil from "@/utils/phoneUtil";

export default function CustomerInfo({ order }) {
    if (!order?.customer) {
        return null;
    }
    const { t, i18n } = useTranslation();
    const { customer } = order;
    const { firstName, lastName, address, email, phone } = customer;
    const formattedAddress = addressUtil.formatAddress(address, t);
    const fullName = [firstName, lastName].filter(Boolean).join(" ");

    return (
        <List>
            <ListItem>
                <ListItemText
                    primary={
                        <>
                            {fullName && (
                                <Typography variant="body1" sx={{ mb: 1 }}>
                                    {fullName}
                                </Typography>
                            )}

                            {formattedAddress?.trim() && (
                                <Typography variant="body2" sx={{ mb: 1 }}>
                                    {t("dccove.order.section.address.with.colon.label", { address: formattedAddress })}
                                </Typography>
                            )}

                            {email && (
                                <Typography
                                    variant="body2"
                                    sx={{
                                        mb: 1,
                                        wordBreak: "normal",
                                        overflowWrap: "anywhere",
                                    }}
                                >
                                    {t("dccove.order.section.email.with.colon.label", { email: email })}
                                </Typography>
                            )}

                            {phone && (
                                <Typography variant="body2">
                                    {t("dccove.order.section.phone.with.colon.label", { phone: phoneUtil.normalizeToNationalPhoneNumber(phone) })}
                                </Typography>
                            )}
                        </>
                    }
                />
            </ListItem>
        </List>
    );
}