# Multi-stage build for Next.js expense-tracker
# Stage 1: Build the application
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev deps needed for build)
RUN npm ci && \
    npm cache clean --force

# Copy application source
COPY . .

# Build Next.js application
RUN npm run build

# Stage 2: Runtime container (production)
FROM node:20-alpine

WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Copy package files
COPY --from=builder /app/package*.json ./

# Install ONLY production dependencies (exclude dev deps)
RUN npm ci --only=production && \
    npm cache clean --force

# Copy built application from builder stage (not node_modules!)
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next

# Set proper permissions
RUN chown -R nextjs:nodejs /app

# Switch to non-root user
USER nextjs

# Expose the port (Next.js runs on 3000 by default)
EXPOSE 3000

# Health check to verify the app is running
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:3000/ || exit 1

# Start the application in production mode
CMD ["npm", "start"]
