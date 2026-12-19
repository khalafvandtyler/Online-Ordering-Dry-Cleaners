import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from 'react-router-dom';

import OTPInput from "@/components/inputs/OTPInput";
import { Button, Grid, Typography, FormHelperText, Box } from "@mui/material";
import AuthWrapper from 'sections/auth/AuthWrapper';
import authService from "@/api/authService";
import { useTranslation } from 'react-i18next';
import Loader from '@/components/Loader';
import RegistrationStepper from '@/sections/auth/RegistrationStepper';
import AnimateButton from '@/components/extended/AnimateButton';

const VERIFICATION_CODE_LENGTH = 6;

export default function StoreRegistrationSecondStep() {
    const [otp, setOtp] = useState("");
    const [verificationError, setVerificationError] = useState("");
    const { registrationSessionId } = useParams();
    const locale = localStorage.getItem(`${registrationSessionId}_locale`) || "en-US";
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const formRef = useRef(null);

    const handleSubmit = async (e) => {
        e?.preventDefault();
        if (loading || otp.length !== VERIFICATION_CODE_LENGTH) {
            return;
        }
        const payload = {
            registrationSessionId: registrationSessionId,
            verificationCode: otp
        };
        try {
            setLoading(true);
            setVerificationError("");
            const response = await authService.storeRegistrationSecondStep(payload);
            if (response?.code === 0 && response?.data) {
                navigate("/registration-third-step/" + registrationSessionId);
            } else if (response?.code === 1043) {
                navigate("/email-already-registered" + "?lang=" + (i18n.language || "en-US"));
            } else if (response?.code === 1039) {
                setVerificationError("dccove.registration.email.verification.page.error.session.doesnot.exist.message");
            } else if (response?.code === 1040) {
                setVerificationError("dccove.registration.email.verification.page.error.maximum.attempts.exceeded.message");
            } else if (response?.code === 1041) {
                setVerificationError("dccove.registration.email.verification.page.error.session.expired.message");
            } else if (response?.code === 1042) {
                setVerificationError("dccove.registration.email.verification.page.error.incorrect.code.message");
            } else if (response?.code === 1044) {
                setVerificationError("dccove.registration.email.verification.page.error.session.is.used.message");
            } else {
                setVerificationError("dccove.generic.error.message");
            }
        } catch (err) {
            setVerificationError("dccove.generic.error.message");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (otp.length === VERIFICATION_CODE_LENGTH) {
            formRef.current?.requestSubmit();
        }
    }, [otp]);

    return (
    <>
    {loading && <Loader />}
    <AuthWrapper defaultLocale={locale} authCardWidth={550}>
        <Box component="form" ref={formRef} noValidate onSubmit={handleSubmit}>
            <Grid container direction="column" spacing={3}>
                <Grid size={12}>
                    <Typography variant="h3">{t("dccove.sign.up.page.title")}</Typography>
                </Grid>
                <Grid size={12} sx={{ mb: 3, mt: 3}}>
                    <RegistrationStepper activeStep={1} />
                </Grid>
                <Grid size={12}>
                    <Typography variant="h6" sx={{ fontSize: '0.95rem'}}>{t("dccove.registration.email.verification.page.message")}</Typography>
                </Grid>
                <Grid size={12} sx={{ mt: 2 }}>
                    <OTPInput length={VERIFICATION_CODE_LENGTH} onChange={setOtp} />
                    <AnimateButton>
                        <Button
                            type="submit"
                            variant="contained"
                            sx={{ py: 1.5, mt: 4 }}
                            disabled={otp.length !== VERIFICATION_CODE_LENGTH}
                            fullWidth
                        >
                            {t("dccove.registration.email.verification.page.verify.code.button.label")}
                        </Button>
                    </AnimateButton>
                    {verificationError && (<FormHelperText error sx={{ fontSize: '0.9rem' , mt: 2}}> {t(verificationError)} </FormHelperText>)}
                </Grid>
            </Grid>
        </Box>
    </AuthWrapper>
    </>
    );
}
