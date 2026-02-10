import React, { useState, useRef } from 'react'
import '../stylesheets/main.css'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Pie, PieChart } from 'recharts';
import user from '../photos/user.jpg';
import document from '../photos/document.png';

const Main = () => {

    const [submitted, setSubmitted] = useState(false);
    const [dataObj, setDataObj] = useState({});

    const safeNum = (v, decimals = 2) => {
        const n = Number(v);
        return Number.isFinite(n) ? Number(n.toFixed(decimals)) : 0;
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setSubmitted(true);
        const inpObject = {
            LocationDescription: e.target.mLocDes.value,
            Observations: e.target.mObservations.value,
            SuspectedPollutant: e.target.mSusPoll.value,
            MoisturePresence: parseFloat(e.target.mMoistPres.value),
            ParticleDustLevel: parseFloat(e.target.mPartDustLev.value),
            SurfaceContactLevel: parseFloat(e.target.mSurfContLev.value),
            LivingSystemStress: parseFloat(e.target.mLivSysStr.value),
            InfrastructureInvolvement: parseFloat(e.target.mInfraInvolv.value),
            Concentration: parseFloat(e.target.mConc.value),
            AffectedAreaSize: parseFloat(e.target.mAffAreaSize.value),
            Reversibility: parseFloat(e.target.mReverse.value),
        };
        console.log("InpOBJ:", inpObject);
        try {
            const res = await axios.post(
                'http://localhost:1700/model/predict_env',
                inpObject
            );
            setDataObj(res.data.modelResults);
            console.log("DataOBJ:", res.data.modelResults);
                console.log(dataObj)
            } catch (err) {
                console.error("Prediction error:", err);
            }
    }   
    const sphereObj = dataObj.sphereObj || {};
    const contributionsData = submitted && dataObj ? [
        { name: 'Anthrosphere', value: safeNum(Math.abs(sphereObj.Anthrosphere)) },
        { name: 'Atmosphere',   value: safeNum(Math.abs(sphereObj.Atmosphere)) },
        { name: 'Biosphere',    value: safeNum(Math.abs(sphereObj.Biosphere)) },
        { name: 'Hydrosphere',  value: safeNum(Math.abs(sphereObj.Hydrosphere)) },
        { name: 'Lithosphere',  value: safeNum(Math.abs(sphereObj.Lithosphere)) }
    ] : [];
        
    const severityObj = dataObj.severityObj || {};
    const severityData = submitted && dataObj ? [
        { name: 'Mild',     value: safeNum(Math.abs(severityObj.Mild)) },
        { name: 'Moderate', value: safeNum(Math.abs(severityObj.Moderate)) },
        { name: 'Safe',     value: safeNum(Math.abs(severityObj.Safe)) },
        { name: 'Severe',   value: safeNum(Math.abs(severityObj.Severe)) }
    ] : [];


    return ( 
    <div className="mContainer">
        <div className='mNavbar'>
            <h2 className='mHeader'>Dashboard</h2>
            <h2 className='mContrib'>Exoticx17</h2>
            <img src={user} alt="userLogo"  className='mUser'/>
            <img src={document} alt="documentLogo" className='mDoc'/>
        </div>
         <div className='mInput'>
            <p className='mPredHead'>Ready to predict environmental problems?</p>
            <form className='mForm' onSubmit={onSubmit} autoComplete="off">
                <div className='mInps'>
                    <div className='mFirstInps'>
                        <input type="text" placeholder='Suspected Pollutant' className='mInput1Box' name="mSusPoll"/>
                        <input type="text" placeholder='Observations' className='mInput2Box' name="mObservations"/>
                        <textarea placeholder='Location Description' className='mTextArea' name="mLocDes"/>
                    </div>
                    <div className='mSecondInps'>
                        <input type="number" placeholder='Moisture Presence' className='mInput3Box' name="mMoistPres" min="0" max="10" step="0.01"/>
                        <input type="number" placeholder='Particle Dust Level' className='mInput4Box' name="mPartDustLev" min="0" max="10" step="0.01"/>
                        <input type="number" placeholder='Surface Contact Level' className='mInput5Box' name="mSurfContLev" min="0" max="10" step="0.01"/>
                        <input type="number" placeholder='Living System Stress' className='mInput6Box' name="mLivSysStr" min="0" max="10" step="0.01"/>
                    </div>
                    <div className='mThirdInps'>
                        <input type="number" placeholder='Infrastructure Involvement' className='mInput7Box' name="mInfraInvolv" min="0" max="10" step="0.01"/>
                        <input type="number" placeholder='Concentration' className='mInput8Box' name="mConc" min="0" max="10" step="0.01"/>
                        <input type="number" placeholder='Affected Area Size' className='mInput9Box' name="mAffAreaSize" min="0" max="10" step="0.01"/>
                        <input type="number" placeholder='Reversibility' className='mInput10Box' name="mReverse" min="0" max="10" step="0.01"/>
                    </div>
                </div>
                <button type='submit' className='mSubmitBtn'>Submit</button>
            </form>
        </div>
        <div className='mOutput' style={submitted ? {display: 'block'} : {display: 'none'}}>
            <h3 className='projectPredHeader'>Project Predictions</h3>
            <div className='sphereCharts'>
                <div className='left1Column'>
                    <p className='primaryFieldHead'>Primary Affected Sphere of Earth: <br/>{dataObj.sphere_value}</p>
                </div>
                <div className='right1Column'>
                    <h2 className='contributionsTitle'>Sphere Contributions</h2>
                    <BarChart width={1000} height={600} data={contributionsData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barCategoryGap={15}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{ fontSize: 14 }}/>
                        <YAxis domain={[0, 1]} ticks={[0, .25, .5, .75, 1]}/>
                        <Tooltip />
                        <Bar dataKey="value" fill="rgb(0, 105, 131)" />
                    </BarChart>
                </div>
            </div>
            <div className='severityCharts'>
                <div className='left2Column'>
                    <h2 className='severityTitle'>Severity Contributions</h2>
                    <PieChart width={650} height={600}  margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barCategoryGap={15}>
                        <Tooltip />
                        <Pie
                            data={severityData}
                            dataKey="value"
                            nameKey="name"
                            outerRadius={200}
                            fill="rgb(199, 179, 0)"
                            strokeWidth={3} 
                        />
                    </PieChart>
                </div>
                <div className='right2Column'>
                    <p className='severityFieldHead'>Severity of Incident: <br/>{dataObj.severity_value}</p>
                </div>
            </div>
        </div>
    </div>
    );
}
 
export default Main;