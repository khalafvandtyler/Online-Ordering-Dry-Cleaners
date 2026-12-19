import { styled } from "@mui/material/styles";
import { Stepper, Step, StepLabel, StepIcon, Box, StepConnector, stepConnectorClasses } from "@mui/material";
import { useTranslation } from 'react-i18next';
import labelFormat from "@/utils/labelFormat";
import localeUtil from "@/utils/localeUtil";

const RegistrationStepConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 10
  },
  [`& .${stepConnectorClasses.line}`]: {
    borderColor: theme.palette.grey[300]
  },
  [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
    borderColor: theme.palette.primary.main
  },
  [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
    borderColor: theme.palette.primary.main
  }
}));

export default function RegistrationStepper({ activeStep }) {
  const { t, i18n } = useTranslation();
  const steps = [
    t("dccove.auth.section.registration.stepper.business.details.label"),
    t("dccove.auth.section.registration.stepper.email.verification.label"),
    t("dccove.auth.section.registration.stepper.address.details.label"),
    t("dccove.auth.section.registration.stepper.account.details.label")
  ];

  const LocalizedStepIcon = (props) => {
  const localizedNumber =
    typeof props.icon === "number"
      ? labelFormat.numberFormatterWithNoSeparators(
          props.icon,
          localeUtil.getI18NCurrentLocale(i18n)
        )
      : props.icon;

    return <StepIcon {...props} icon={localizedNumber} />;
  };

  return (
    <Box>
      <Stepper
        activeStep={activeStep}
        alternativeLabel
        connector={<RegistrationStepConnector />}
      >
        {steps.map((label, index) => (
          <Step key={index}>
            <StepLabel StepIconComponent={LocalizedStepIcon}>
              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
}
