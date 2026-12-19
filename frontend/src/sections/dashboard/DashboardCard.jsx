import { Grid, Typography, Card, CardHeader, CardContent} from "@mui/material";
import DryCleaningIcon from '@mui/icons-material/DryCleaning';
import LocalLaundryServiceIcon from '@mui/icons-material/LocalLaundryService';
import IronIcon from '@mui/icons-material/Iron';
import MapsHomeWorkIcon from '@mui/icons-material/MapsHomeWork';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import MoreIcon from '@mui/icons-material/More';
import { useTranslation } from 'react-i18next';
import DashboardTile from '@/components/cards/DashboardTile';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';

const CARD_ICON_COLOR = "#ffffff";
const CARD_ICON_FONT_SIZE = 20;

export default function DashboardCard({title, statisticsSummary}) {

    const { t, i18n} = useTranslation();
    const locale = localeUtil.getAdminDashboardCurrentLocale(i18n);

    return (
        <Card sx={{ mb: 3, p: 1, width: "100%" }}>
        <CardHeader title={title} />
        <CardContent>
            <Grid container spacing={3} justifyContent={{ xs: "center", sm: "flex-start" }}>
            <DashboardTile
                title={t("dccove.item.categories.label.dry_cleaning")}
                value={labelFormat.numberFormatterWithNoSeparators(statisticsSummary?.dryCleaningItemsCount, locale)}
                icon={<DryCleaningIcon sx={{ color: CARD_ICON_COLOR, fontSize: CARD_ICON_FONT_SIZE }} />}
                color="#1976f2"
            />
            <DashboardTile
                title={t("dccove.item.categories.label.wash_and_fold")}
                value={labelFormat.numberFormatterWithNoSeparators(statisticsSummary?.washAndFoldItemsCount, locale)}
                icon={<LocalLaundryServiceIcon sx={{ color: CARD_ICON_COLOR, fontSize: CARD_ICON_FONT_SIZE }} />}
                color="#20c4c7"
            />
            <DashboardTile
                title={t("dccove.item.categories.label.ironing")}
                value={labelFormat.numberFormatterWithNoSeparators(statisticsSummary?.ironingItemsCount, locale)}
                icon={<IronIcon sx={{ color: CARD_ICON_COLOR, fontSize: CARD_ICON_FONT_SIZE }} />}
                color="#4c5f89"
            />
            <DashboardTile
                title={t("dccove.item.categories.label.household")}
                value={labelFormat.numberFormatterWithNoSeparators(statisticsSummary?.houseHoldItemsCount, locale)}
                icon={<MapsHomeWorkIcon sx={{ color: CARD_ICON_COLOR, fontSize: CARD_ICON_FONT_SIZE }} />}
                color="#867f12"
            />
            <DashboardTile
                title={t("dccove.item.categories.label.alterations")}
                value={labelFormat.numberFormatterWithNoSeparators(statisticsSummary?.alterationsItemsCount, locale)}
                icon={<ContentCutIcon sx={{ color: CARD_ICON_COLOR, fontSize: CARD_ICON_FONT_SIZE }} />}
                color="#9c27b0"
            />
            <DashboardTile
                title={t("dccove.item.categories.label.others")}
                value={labelFormat.numberFormatterWithNoSeparators(statisticsSummary?.othersItemsCount, locale)}
                icon={<MoreIcon sx={{ color: CARD_ICON_COLOR, fontSize: CARD_ICON_FONT_SIZE }} />}
                color="#5c57b0"
            />
            </Grid>
        </CardContent>
        </Card>
    )
}