export type StudyGroupStarter={id:string;title:string;subject:string;description:string;interests:string[]};
export const STUDY_GROUP_STARTERS:StudyGroupStarter[]=[
 {id:"sat-math",title:"SAT Math practice",subject:"SAT Math",description:"Practice math questions, compare strategies, and review mistakes together.",interests:["academic-support","college-careers","stem"]},
 {id:"sat-reading",title:"SAT Reading & Writing",subject:"SAT Reading and Writing",description:"Work through reading and writing practice and discuss answer choices.",interests:["academic-support","college-careers"]},
 {id:"algebra",title:"Algebra homework circle",subject:"Algebra",description:"Bring algebra questions and learn from each other’s solutions.",interests:["academic-support","stem"]},
 {id:"geometry",title:"Geometry practice",subject:"Geometry",description:"Review diagrams, proofs and geometry homework together.",interests:["academic-support","stem"]},
 {id:"science",title:"Biology & chemistry review",subject:"Science",description:"Review class concepts, compare notes, and prepare for a science assessment.",interests:["academic-support","stem"]},
 {id:"ap-history",title:"AP history study circle",subject:"AP History",description:"Discuss course themes and practice explaining evidence in historical arguments.",interests:["academic-support","college-careers"]},
 {id:"coding",title:"Coding practice partners",subject:"Computer Science",description:"Practice programming, explain an approach, and compare project ideas.",interests:["stem","gaming"]},
 {id:"college-planning",title:"College planning check-in",subject:"College Planning",description:"Organize questions about college planning and work on your own next steps together.",interests:["college-careers"]},
];
export function studyGroupStarter(id:unknown){return typeof id==="string"?STUDY_GROUP_STARTERS.find(starter=>starter.id===id):undefined;}
