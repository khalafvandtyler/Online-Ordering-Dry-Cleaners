import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const SectionAccordion = ({ title, hasItems, children }) => {
  if (!hasItems) return null;

  return (
    <Accordion
      defaultExpanded={true}
      sx={{
        width: '100%',
        '&:not(.Mui-expanded)': {
          mb: 3,
          borderRadius: 2,
        },
        '&.Mui-expanded': {
          mb: 3,
          borderRadius: 2,
        },
      }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h5">{title}</Typography>
      </AccordionSummary>

      <AccordionDetails sx={{ml: 2, mb: 2}}>
        {children}
      </AccordionDetails>
    </Accordion>
  );
};

export default SectionAccordion;