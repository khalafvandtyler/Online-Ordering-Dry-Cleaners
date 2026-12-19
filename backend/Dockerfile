# Build stage
FROM eclipse-temurin:25-jdk AS build

WORKDIR /app

# Copy Maven wrapper and project files first
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

# Make Maven wrapper executable
RUN chmod +x mvnw

# Download dependencies (helps Docker layer caching)
RUN ./mvnw dependency:go-offline

# Copy source code
COPY src/ src/

# Build the application
RUN ./mvnw clean package -DskipTests


# Runtime stage
FROM eclipse-temurin:25-jre

WORKDIR /app

# Create a non-root user
RUN useradd --system --create-home appuser

COPY --from=build /app/target/*.jar app.jar

RUN chown appuser:appuser app.jar

USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
