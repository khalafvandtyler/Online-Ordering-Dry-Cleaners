import { Grid, Card, CardContent, CardActions } from '@mui/material';

const CardGrid = ({data = [], getKey, cardSx = {}, renderContent, renderActions,}) => {
  if (!data?.length) return null;

  return (
    <Grid container spacing={3} justifyContent={{ xs: "center", sm: "flex-start" }}>
      {data.map((item, index) => (
        <Grid
          key={getKey ? getKey(item) : index}
        >
          <Card
            sx={{
              minHeight: 200,
              display: "flex",
              flexDirection: "column",
              border: "1px solid #e0e0e0",
              borderRadius: 2,
              boxShadow: "none",
              ...cardSx,
            }}
          >
            <CardContent
              sx={{
                display: "flex",
                flexDirection: "column"
              }}
            >
              {renderContent(item, index)}
            </CardContent>

            {renderActions && (
              <CardActions sx={{ justifyContent: "flex-end", px: 1.5, pb: 1.5 }}>
                {renderActions(item, index)}
              </CardActions>
            )}
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default CardGrid;