const axios = require('axios');
const pool = require('../db');

const getLargest = (obj) => {
  const keys = Object.keys(obj);
  const values = Object.values(obj);
  const maxIndex = values.indexOf(Math.max(...values));
  return keys[maxIndex];
}

const getModelPredictions = async (req, res) => {
  const {
    MoisturePresence,
    ParticleDustLevel,
    SurfaceContactLevel,
    LivingSystemStress,
    InfrastructureInvolvement,
    Concentration,
    AffectedAreaSize,
    Reversibility,
    LocationDescription,
    Observations,
    SuspectedPollutant
  } = req.body;

  // 🔒 Basic validation
  if (!LocationDescription || !SuspectedPollutant || !Observations) {
    return res.status(400).json({ error: 'Missing required environmental fields' });
  }

  try {
    const flaskResponse = await axios.post(
      'http://127.0.0.1:5000/predict_env',
      {
        MoisturePresence: MoisturePresence,
        ParticleDustLevel: ParticleDustLevel,
        SurfaceContactLevel: SurfaceContactLevel,
        LivingSystemStress: LivingSystemStress,
        InfrastructureInvolvement: InfrastructureInvolvement,
        Concentration: Concentration,
        AffectedAreaSize: AffectedAreaSize,
        Reversibility: Reversibility,
        LocationDescription: LocationDescription,
        Observations: Observations,
        SuspectedPollutant: SuspectedPollutant
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const {
      sphere_value = "",
      severity_value = "",
      sphere_probs = [],
      severity_probs = []
    } = flaskResponse.data || {};

    if (sphere_probs.length !== 5 || severity_probs.length !== 4) {
      throw new Error('Invalid model output from Flask');
    }

    const severityObj = {
      Mild: severity_probs[0],
      Moderate: severity_probs[1],
      Safe: severity_probs[2],
      Severe: severity_probs[3]
    };

    const sphereObj = {
      Anthrosphere: sphere_probs[0],
      Atmosphere: sphere_probs[1],
      Biosphere: sphere_probs[2],
      Hydrosphere: sphere_probs[3],
      Lithosphere: sphere_probs[4],
    };

    const result = await pool.query(
      `INSERT INTO models (
        LocationDescription, Observations, SuspectedPollutant,
        MoisturePresence, ParticleDustLevel, SurfaceContactLevel,
        LivingSystemStress, InfrastructureInvolvement, AffectedAreaSize,
        Concentration, Reversibility, Sphere, Severity
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
        $11,$12,$13
      )
      RETURNING *`,
      [
        LocationDescription,
        Observations,
        SuspectedPollutant,
        MoisturePresence,
        ParticleDustLevel,
        SurfaceContactLevel,
        LivingSystemStress,
        InfrastructureInvolvement,
        AffectedAreaSize,
        Concentration,
        Reversibility,
        sphere_value,
        severity_value
      ]
    );

    res.json({result: result.rows[0], modelResults: { sphereObj, severityObj, sphere_value, severity_value } });
  } catch (error) {
    console.error('Model prediction error:', error.message);
    res.status(500).json({ error: 'Error fetching model predictions' });
  }
};

const getReturnModelPredictions = async (req, res) => { 
  const { id } = req.params;
  try {
  const result = await pool.query(
      'SELECT * FROM models WHERE id = $1 ORDER BY created_at DESC LIMIT 1',
      [id]
    );
    res.json({ result: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching model predictions' });
}};

module.exports = {
  getModelPredictions,
  getReturnModelPredictions
};