
import './App.css';
import Navbar from './components/Navbar'
import {BrowserRouter as Router,Routes,Route,useLocation} from 'react-router-dom'
import { Helmet } from "react-helmet";
import Home from './pages/Home';
import AdminContentManagement from './pages/AdminContentManagement';
import Works from './pages/Works';
import OtherActivities from './pages/OtherActivities';
import Writings from './pages/Writings.js';
import ProjectDetails from './pages/ProjectDetails.js';
import WritingDetails from './pages/WritingDetails.js';
import PageNotFound from './pages/PageNotFound.js';
import DesignLibrary from './pages/DesignLibrary.js'
import LittleThings from './pages/LittleThings.js'
import { createSupabaseSource, usesSupabase, createSnapshotSource, createLocalDraftSource } from './helper/portfolioSource';
import { FetchProjectsList,FetchProjectsDetails,FetchWritingList,FetchDesignLibrary, FetchAllAttachements,FetchWritingsDetails,FetchLittleThings} from './helper/Context';
import { useState,useEffect } from 'react';
import Plyr from 'plyr';

function SiteNavbar() {
  const { pathname } = useLocation();
  return pathname.toLowerCase() === '/admincontentmanagement' ? null : <Navbar />;
}

function sortPortfolioRecords(records, fallback) {
  return [...records].sort((a, b) => {
    const aOrder = Number(a.fields?.displayOrder);
    const bOrder = Number(b.fields?.displayOrder);
    if (Number.isFinite(aOrder) && Number.isFinite(bOrder)) return aOrder - bOrder;
    return fallback(a, b);
  });
}



var vistorBasicData;
var count=0;
function App() {

    const[projectsListData,setProjectsListData] = useState([]);
    const[projectsDetailsData,setProjectsDetailsData] = useState([]);
    const[writingsListData,setWritingsListData] = useState([]);
    const[writingsDetailsData,setWritingsDetailsData] = useState([]);
    const[designLibraryData,setDesignLibraryData] = useState([]);
    const[littleThingsData,setLittleThingsData]=  useState([]);
    const[allAttachements,setAllAttachments] = useState([]);
    const [attachmentsStatus, setAttachmentsStatus] = useState("loading");
    const[allTools,setAllTools] = useState([]);

   

      // eslint-disable-next-line
    const players = Array.from(document.querySelectorAll('.js-player')).map((p) => new Plyr(p));



    var projects,tagArray,writings; 
    var base = createLocalDraftSource() || (usesSupabase ? createSupabaseSource() : createSnapshotSource());
    
    const getRecords = async () =>{
      const records = sortPortfolioRecords(await base('Projects List').select({maxRecords: 100,sort:[{field: "project_Id"}]}).firstPage(),
        (a, b) => String(a.fields.project_Id ?? '').localeCompare(String(b.fields.project_Id ?? ''), undefined, { numeric: true }));
      projects = await records.reduce( function (r, a) {
          r[a.fields.projectGroupName] = r[a.fields.projectGroupName] || [];
          tagArray = a.fields.Project_Tags.split(",");
          a.fields.Project_Tags = tagArray;
          r[a.fields.projectGroupName].push(a.fields);
          return r;
      }, {});
      var projectsList=[];
      for(let key in projects) {
                  var obj = {"projectGroupName":key,"projectsDetails":projects[key]}
                  projectsList.push(obj);
          }

          setProjectsListData(projectsList);

         
    }

    const getProjectsDetailsRecords = async () =>{
      const records = sortPortfolioRecords(await base('Projects List').select({maxRecords: 100,sort:[{field: "project_Id"}]}).firstPage(),
        (a, b) => String(a.fields.project_Id ?? '').localeCompare(String(b.fields.project_Id ?? ''), undefined, { numeric: true }));
      for(var i=0;i<=records.length-1;i++){

        const dataUrl = records[i].fields.jsonAttachement?.[0]?.url;
        if (!dataUrl) { records[i].fields.ProjectDetails = []; continue; }
        const ProjectDetailsFromJson = await fetch(dataUrl)
        .then((response) => response.json())
        .then((responseJson) => {
          return responseJson;  
        }) 
        .catch((error) => {
          console.error(error);
        });
        
        records[i].fields.ProjectDetails = ProjectDetailsFromJson;
      }
      
      setProjectsDetailsData(records);
    }

    const getWritingRecords = async () =>{
      const records = sortPortfolioRecords(await base('Writing List').select({maxRecords: 100,sort:[{field: "writing_ID"}]}).firstPage(),
        (a, b) => String(a.fields.writing_ID ?? '').localeCompare(String(b.fields.writing_ID ?? ''), undefined, { numeric: true }));

      for(var i=0;i<=records.length-1;i++){

        if(records[i].fields.jsonAttachement?.[0]?.url){

          const dataUrl = records[i].fields.jsonAttachement?.[0]?.url;
        if (!dataUrl) { records[i].fields.ProjectDetails = []; continue; }
          const WritingDetailsFromJson = await fetch(dataUrl)
          .then((response) => response.json())
          .then((responseJson) => {
            return responseJson;  
          }) 
          .catch((error) => {
            console.error(error);
          });
        records[i].fields.WritingDetails = WritingDetailsFromJson;
      } else { records[i].fields.WritingDetails = []; }
      }

      writings = await records.reduce( function (r, a) {
        r[a.fields.writingGroupName] = r[a.fields.writingGroupName] || [];
        r[a.fields.writingGroupName].push(a.fields);
        return r;
    }, {});
    var writingsList=[];
    for(let key in writings) {
                var obj = {"writingGroupName":key,"WritingDetails":writings[key]}
                writingsList.push(obj);
        }





      setWritingsListData(writingsList);
      setWritingsDetailsData(records);

    }

    const getDesignLibrary = async()=>{

      const records = sortPortfolioRecords(await base('DesignLibraryData').select({maxRecords: 100}).firstPage(),
        (a, b) => (Number.parseFloat(String(a.fields.Category || '').split('. ')[0]) || 0) - (Number.parseFloat(String(b.fields.Category || '').split('. ')[0]) || 0));

          const groupBy = (array, key) => {


          var reduced = array.reduce((result, currentValue) => {
            (result[currentValue.fields[key]] = result[currentValue.fields[key]] || []).push(
              currentValue.fields
            );

            return result;

          }, {});
          return reduced
        };


   
        const groupedObj = groupBy(records,"Category");

        let sortable = [];
for (var item in groupedObj) {
    sortable.push({"catergory":item,"order": item.split(". ")[0],
      "displayOrder": groupedObj[item][0]?.displayOrder, "Items":groupedObj[item]});
}


  

        var designLibraryDataArray = sortable.sort((a, b) => {
          const aOrder = Number(a.displayOrder), bOrder = Number(b.displayOrder);
          return Number.isFinite(aOrder) && Number.isFinite(bOrder) ? aOrder - bOrder : a.order - b.order;
        });
        setDesignLibraryData(designLibraryDataArray);      
    }

    const getLittleThings = async()=>{
      const littleThingsData = sortPortfolioRecords(await base('Little Details').select({maxRecords: 100,sort:[{field: "Name"}]}).firstPage(),
        (a, b) => String(a.fields.Name ?? '').localeCompare(String(b.fields.Name ?? '')));
      setLittleThingsData(littleThingsData);
      console.log()
    }

    const getAllAttachements = async () => {
      try {
        const records = sortPortfolioRecords(await base('All-Attachments').select({maxRecords: 100, sort: [{field: "project_Id"}]}).firstPage(),
          (a, b) => String(a.fields.project_Id ?? '').localeCompare(String(b.fields.project_Id ?? ''), undefined, { numeric: true }));
        setAllAttachments(records);
        setAttachmentsStatus("ready");
      } catch (error) {
        setAttachmentsStatus("error");
      }
    };
    const getToolsFamiliar = async()=>{
      const allToolsRecords = sortPortfolioRecords(await base('Tools').select({maxRecords: 100,sort:[{field:"orderID"}]}).firstPage(),
        (a, b) => String(a.fields.orderID ?? '').localeCompare(String(b.fields.orderID ?? ''), undefined, { numeric: true }));
      setAllTools(allToolsRecords);
    }

    useEffect(()=>{
        getRecords();
        getProjectsDetailsRecords();
        getWritingRecords();
        getDesignLibrary();
        getAllAttachements();
        getLittleThings();
        getToolsFamiliar();
    },
    // eslint-disable-next-line
    [])


  return (
    <FetchLittleThings.Provider value={{littleThingsData,setLittleThingsData}}>
  <FetchProjectsList.Provider value={{projectsListData,setProjectsListData}}>
  <FetchProjectsDetails.Provider value={{projectsDetailsData,setProjectsDetailsData}}>
  <FetchWritingList.Provider value={{writingsListData,setWritingsListData}}>
      <FetchDesignLibrary.Provider value={{designLibraryData,setDesignLibraryData}}>
        <FetchWritingsDetails.Provider value={{writingsDetailsData,setWritingsDetailsData}}>
        <FetchAllAttachements.Provider value={{allAttachements,setAllAttachments,allTools,setAllTools,attachmentsStatus}}>
       
    <div className="App">
   

      <Router>
      <Helmet>
        <title> Manohar Manu | UX UI</title>
        <meta name="description" content="Hey, I'm Manohar. I'm a User Experience designer based out in Bangalore, India"/>
        <meta name="robots" content="index,follow"/>
        <meta name="googlebot" content="index,follow"/>
        <meta name='keywords' content='manoharmanu,manoharmanu.in,manu,manohar,manohar ui/ux,manoharmanu ui/ux,ui/ux designer in bagalore,ui/ux,ui/ux designer,ui/ux developer,ui/ux architect,ui/ux artist,ui/ux analyst,ui/ux app design,about ui/ux developer,all about ui/ux design,best ui ux design,best ui ux designer,cv ui ux designer,ui/ux designer job description' />

    </Helmet>

        
        <SiteNavbar />
        <Routes>
        <Route exact path='/' element={<Home />}/>
          <Route path="/AdminContentManagement" element={<AdminContentManagement />}/>
          <Route path='/Works' element={<Works />}/>
          <Route path='/Writings' element={<Writings />}/>
          <Route path='/OtherActivities' element={<OtherActivities />}/>
          <Route path='/ProjectDetails/:id' element={<ProjectDetails />}/>
          <Route path='/WritingDetails/:id' element={<WritingDetails />}/>
          <Route path='/littleThings' element={<LittleThings />}/>
          <Route path='/DesignLibrary' element={<DesignLibrary />}/>
          <Route path="*" element={<PageNotFound />} />
         
        </Routes>
      </Router>
    </div>
    </FetchAllAttachements.Provider>
    </FetchWritingsDetails.Provider>
    </FetchDesignLibrary.Provider>
    </FetchWritingList.Provider>
    </FetchProjectsDetails.Provider>
    </FetchProjectsList.Provider>
    </FetchLittleThings.Provider>
  );
}

export default App;
