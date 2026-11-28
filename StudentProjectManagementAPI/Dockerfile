# ─── Stage 1: Build ────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy csproj and restore (layer cache)
COPY StudentProjectManagementAPI/StudentProjectManagementAPI.csproj ./StudentProjectManagementAPI/
RUN dotnet restore ./StudentProjectManagementAPI/StudentProjectManagementAPI.csproj

# Copy everything and publish
COPY StudentProjectManagementAPI/ ./StudentProjectManagementAPI/
WORKDIR /src/StudentProjectManagementAPI
RUN dotnet publish StudentProjectManagementAPI.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

# ─── Stage 2: Runtime ──────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish .

# Railway sets the $PORT env variable; ASP.NET will bind to it
ENV ASPNETCORE_ENVIRONMENT=Production

EXPOSE 8080

ENTRYPOINT ["dotnet", "StudentProjectManagementAPI.dll"]
