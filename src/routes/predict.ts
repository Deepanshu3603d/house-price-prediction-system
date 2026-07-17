import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  area: z.number().positive(),
  bedrooms: z.number().int().nonnegative(),
  bathrooms: z.number().int().nonnegative(),
  stories: z.number().int().nonnegative(),
  parking: z.number().int().nonnegative(),
  mainroad: z.enum(["yes", "no"]),
  guestroom: z.enum(["yes", "no"]),
  basement: z.enum(["yes", "no"]),
  hotwaterheating: z.enum(["yes", "no"]),
  airconditioning: z.enum(["yes", "no"]),
  prefarea: z.enum(["yes", "no"]),
  furnishingstatus: z.enum([
    "furnished",
    "semi-furnished",
    "unfurnished",
  ]),
});

export const Route = createFileRoute("/predict")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();

          const parsed = schema.safeParse(body);

          if (!parsed.success) {
            return Response.json(
              {
                error: "Invalid input",
                details: parsed.error.flatten(),
              },
              { status: 400 }
            );
          }

          const flaskResponse = await fetch(
            "http://127.0.0.1:5000/predict",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(parsed.data),
            }
          );

          const result = await flaskResponse.json();

          return Response.json(result, {
            status: flaskResponse.status,
          });
        } catch (err) {
          console.error(err);

          return Response.json(
            {
              error: "Cannot connect to Flask backend.",
            },
            {
              status: 500,
            }
          );
        }
      },
    },
  },
});