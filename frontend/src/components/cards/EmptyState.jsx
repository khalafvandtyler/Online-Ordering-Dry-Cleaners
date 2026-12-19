import { Box, Stack, Typography } from "@mui/material";
import InboxIcon from '@mui/icons-material/Inbox';
import ContentPasteSearchIcon from '@mui/icons-material/ContentPasteSearch';

export default function EmptyState({
  title,
  description,
  isSearchingOrFiltering,
}) {
  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      py={8}
      px={2}
      width="100%"
    >
      <Stack spacing={2} alignItems="center" maxWidth={420}>
        {isSearchingOrFiltering ? (
            <ContentPasteSearchIcon
                sx={{
                    fontSize: 56,
                    color: "text.secondary",
                    opacity: 0.7,
                }}
            />
            ) :
            (
            <InboxIcon
              sx={{
                fontSize: 56,
                color: "text.secondary",
                opacity: 0.7,
              }}
            />
          )
        }

        <Typography variant="h6" fontWeight={600} textAlign="center">
          {title}
        </Typography>

        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
          >
            {description}
          </Typography>
        )}
      </Stack>
    </Box>
  );
}