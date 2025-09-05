-- CreateTable
CREATE TABLE "public"."Executions" (
    "id" TEXT NOT NULL,
    "workflowId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "error" TEXT,

    CONSTRAINT "Executions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Executions_workflowId_idx" ON "public"."Executions"("workflowId");
