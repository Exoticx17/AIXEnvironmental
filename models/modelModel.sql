CREATE TABLE models (
    id SERIAL PRIMARY KEY,
    LocationDescription TEXT NOT NULL,
    Observations TEXT NOT NULL,
    SuspectedPollutant TEXT NOT NULL,
    MoisturePresence VARCHAR NOT NULL,
    ParticleDustLevel VARCHAR NOT NULL,
    SurfaceContactLevel VARCHAR NOT NULL,
    LivingSystemStress VARCHAR NOT NULL,
    InfrastructureInvolvement VARCHAR NOT NULL,
    AffectedAreaSize VARCHAR NOT NULL,
    Concentration VARCHAR NOT NULL,
    Reversibility VARCHAR NOT NULL,
    Severity VARCHAR NOT NULL,
    Sphere VARCHAR NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
