# Stage 1: Build the Spring Boot application
FROM maven:3.9.9-eclipse-temurin-17 AS build

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn clean package -DskipTests

# Stage 2: Run the application
FROM eclipse-temurin:17-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# Memory limits keep Java inside Render's small free server (512 MB).
CMD ["sh", "-c", "exec java -XX:MaxRAMPercentage=70 -XX:+UseSerialGC -Xss512k -Dserver.port=${PORT:-8080} -jar app.jar"]