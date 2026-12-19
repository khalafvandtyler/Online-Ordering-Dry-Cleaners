import { useEffect } from "react";
import { useTranslation } from "react-i18next";

const OPERATOR_LOCALE_KEY = "dccove_app_operatorLocale";

export default function useOperatorLocale() {
    const { i18n } = useTranslation();

    useEffect(() => {
        const operatorLocale = localStorage.getItem(OPERATOR_LOCALE_KEY);

        if (operatorLocale && operatorLocale !== i18n.language) {
            i18n.changeLanguage(operatorLocale);
        }
    }, [i18n]);
}