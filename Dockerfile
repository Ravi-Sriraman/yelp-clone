FROM openjdk:17-jdk-slim

# Set working directory
WORKDIR /app

# Copy gradle wrapper and build files
COPY gradlew .
COPY gradle gradle
COPY build.gradle.kts .
COPY settings.gradle.kts .

# Make gradlew executable
RUN chmod +x ./gradlew

# Copy source code
COPY src src

# Build the application
RUN ./gradlew build -x test

# Extract the built jar
RUN mkdir -p build/dependency && (cd build/dependency; jar -xf ../libs/*.jar)

# Use a multi-stage build for smaller final image
FROM openjdk:17-jre-slim

# Install curl for health checks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Create a non-root user
RUN groupadd -r yelp && useradd -r -g yelp yelp

# Set working directory
WORKDIR /app

# Copy the extracted jar files from build stage
COPY --from=0 /app/build/dependency/BOOT-INF/lib lib
COPY --from=0 /app/build/dependency/META-INF META-INF
COPY --from=0 /app/build/dependency/BOOT-INF/classes .

# Change ownership to the yelp user
RUN chown -R yelp:yelp /app
USER yelp

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/actuator/health || exit 1

# Run the application
ENTRYPOINT ["java", "-cp", ".:lib/*", "ai.ravi.yelp.YelpApplication"]