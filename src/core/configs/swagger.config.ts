import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export default async function configureSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle("BlackPearl API")
    .setDescription("BlackPearl lug‘at va tarjima API hujjatlari.")
    .setVersion("1.0.0")
    .addTag("Auth")
    .addTag("Users")
    .addTag("Roles")
    .addTag("Permissions")
    .addTag("Language")
    .addTag("Dictionary")
    .addTag("Learning")
    .addBearerAuth(
      { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      "bearer",
    )
    .build();

  const doc = SwaggerModule.createDocument(app, config, {
    autoTagControllers: false,
  });

  SwaggerModule.setup("docs", app, doc, {
    useGlobalPrefix: true,
    swaggerOptions: { persistAuthorization: true },
  });
}
