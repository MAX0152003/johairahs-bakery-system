import {lockedPhotoDisplayPath} from './catalog-locked-photo-v1007.mjs?v=104900';
import {associateLabels896,createReplayGate898,releaseScope897} from './living-release-v900.mjs?v=90000';
import {createAdaptive891,createFeedback892,commandHealth895} from './living-device-v891.mjs?v=89500';
import {closingBounds886,receivingEvidence887,replayFilter888,discountScenarios889,closingReview890} from './living-closing-v886.mjs?v=89000';
import {supplierGroups884,supplierComparisonEvidence,restockEvidence885,restockExport885} from './living-supplier-v883.mjs?v=104900';
import {createBasketDraft880,discountLimit880,closingSnapshot880,restockPlan880,labelCandidates881,expiryPage881} from './living-planning-v880.mjs?v=88100';
import {mountOwnerPreview,syncCustomerPreview,catalogPhotoEvidence,mountReadinessPreview,reconcileCustomerDisplay} from './aura-evolution-previews.mjs?v=104900';
import {cartReadout877,syncReadout877,beltFeedback877,boundedCartExit877} from './living-cashier-v877.mjs?v=87700';
import {createTabQueue875} from './living-queue-v875.mjs?v=87500';
import {createDeviceQueue882,queueKey882} from './living-device-queue-v882.mjs?v=88200';
import {bundlePairs873,discountPreview873,receiptComposition873,paymentComparison873,commandAnswer873} from './living-insights-v873.mjs?v=87300';
import {pricePreview871,dailyPreview871,manilaDay871,cashPreview871,createCartQueue871,mobilePhotoFlight871,createRush872,replay872} from './living-v871.mjs?v=87200';
import {mountStations870,disposeStations870} from './stations-v870.mjs?v=104900';
import {shortcutIntent630,resolveShortcut630,installDeviceEvents630,deviceSettings630,bindInstall630,bindPush630,setNativeBadge630,unsubscribeNative630,recordTiming630,timingText630,clearTiming630} from './native-device-v630.mjs?v=63000';
import {createTabMemory,bindNativePullRefresh,bindNativePreviewDismiss,installNativeKeyboard,nativeHaptic,createNativeDrafts,updatedReceived623,readyPhotoRows623,idleWarm623} from './native-experience-v610.mjs?v=104900';
import {markedRepair,markedRevision,photoMismatch600} from './owner-photo-review-v585.mjs?v=60000';
import {processUploadedProductPhoto,configurePhotoCPU,resetPhotoCPUBackoff} from './photo-pipeline-v579.mjs?v=60100';
import {packagingContext} from './catalog-subject-v574.mjs?v=57400';
import {restoreCloudPreview,saveCloudPreview} from './photo-cloud-backup.mjs';
import {photoDB,photoKey,photoLocalUrl,localPhotoRouteAvailable,repairDue,failedPhotoRecord,catalogSignature,canPatchCatalogProduct,readLocalPreview} from './photo-lifecycle.mjs?v=57500';
import {computeFinancials,financialCostCoverage,catalogEvidenceAlerts,localReadiness,probeRetailHost} from './retail-evidence-v450.mjs?v=52200';
import {installPremiumAppearance,bindPremiumAppearance,themeControls,dailyBrief,recentPages,rememberPage,openCommandCenter,detectPhotoBarcodes,exactMultiMatches,configureCameraFocus,resourceProfile,canResumeSync,priceAtMargin} from './premium-workspace-v450.mjs?v=104900';
import {adjacentProduct,bindSwipe,bindEdgeNavigation,bindPhotoZoom,bindRetailValidation,bindProductTouchCalloutGuard,bindSearchClear650} from './retail-interactions-v410.mjs?v=87800';
import {stockSummary,receiptSummary,supplierSummary,bindOperationsWorkspace} from './operations-workspace-v382.mjs';
import {trimVisualCache,canWarmMedia} from './catalog-runtime-v370.mjs?v=59800';
import {consistencyAudit,workflowPriorities} from './workflow-intelligence-v260.mjs';
import {openBackupDialog} from './catalog-backup-v255.mjs';
import {duplicateInvoices,purchaseBudget,expirySummary} from './business-operations-v250.mjs';
import {checkoutBalance,scannerOutcome,validateCheckoutItems} from './workspace-v245.mjs?v=52200';
import {syncVisualKnowledge,publishVisualKnowledge,clearVisualSync} from './shared-visual-v238.mjs';
import {contextualQuery,evidenceDecision,exactLookupCandidates} from './recognition-v240.mjs?v=50600';
import {geminiTask,publicLabel,clearGeminiHybrid,photoCloudConsent,resetPhotoCloudConsent,publicPhotoSample,rankPublicRows,publicReceiptCandidates} from './gemini-hybrid-v223.mjs?v=56300';
import {prepareDisplayInput} from './image-intelligence-v217.mjs?v=281';
import {allowSyncAttempt,recordSyncFailure,clearSyncRetry,clearSyncGuards} from './sync-guard-v220.mjs';
import {localReasoningEnabled,setLocalReasoning,localReasoningCapable,localReasoningHint,stopLocalReasoning} from './local-reasoning-v221.mjs';
import {receiptReconciliation} from './receipt-reconcile-v216.mjs';
import {demandForecast,costAnomaly,demandBacktest} from './business-forecast-v218.mjs';
import {syncSharedKnowledge,publishOwnerCorrection} from './shared-knowledge-v226.mjs';
import {requestAI,aiClientMetrics} from './ai-client-v235.mjs';
import {catalogKnowledgeAudit,knowledgeIssueLabel} from './catalog-knowledge-v212.mjs';
import {croppedLabelPhoto,warmVisualMemory,wasmBarcodeCandidates} from './photo-finder-v210.mjs?v=45003';
import {readPdfReceipt} from './supplier-pdf-v260.mjs';
import {preorderMarkup,mountPreorders} from './bakery-preorders-v260.mjs';
import {acquireCamera,releaseCamera} from './scanner-camera-v260.mjs';
import {mountLiveAICheck,liveAICheckMarkup} from './live-ai-check-v260.mjs?v=50600';
import {deviceCheckMarkup,mountDeviceCheck} from './device-check-v260.mjs?v=375';
import {displayPreferenceMarkup,bindDisplayPreference,applyDisplayPreference} from './ui-preferences-v280.mjs';
applyDisplayPreference();
import {bindRack864} from './rack-v864.mjs?v=104900';
import {scenePlan840,mountScenes840,disposeScenes840,bindShelves840,chapter850,playOpening850,arcPose853,chooseArc853,bindTheater853,bindStore860,storeWindow860,cartFlight860} from './scenes-v840.mjs?v=86700';
import {bindSwipeShowcase810} from './swipe-showcase-v810.mjs?v=81002';
import {bindCinematicCatalog800,mountCinematic800,disposeCinematic800,pulse800} from './cinematic-v800.mjs?v=81000';
import {workspaceTone780,mountWorkspace780,disposeWorkspace780,enterWorkspace780,animateAuth780} from './interactive-v780.mjs?v=90100';
import {immersiveTone750,immersiveSlides750,bindImmersive750} from './immersive-v750.mjs?v=85200';
import {initAppearance,appearanceMarkup,bindAppearance,enterPage,animateProductDetail,createScrollMemory,navigateWithMotion,returnToPageTop,motionAllowed,nativePressFeedback,installVisualFeedback,focusWithinDialog,bindReleaseUpdate,currentAppVersion,installGalleryMotion,observeGalleryMotion,bindSpatialDock,bindPhotoSwipe,animateSpatialEntry,primeNearbyPhotos,installGenerationMotion,animateOverview,showStoreNotice,clearStoreNotice} from './ui-motion-v310.mjs?v=104900';
import {parseCatalogIntent,matchesPrice,unitMargin,recordedSalesDays,horizontalGesture} from './spatial-core-v360.mjs?v=360';
initAppearance();installPremiumAppearance();installVisualFeedback();installGalleryMotion();installGenerationMotion();
import {reconciliationPairs,possibleExisting,selectMergeOrder,knownPackBarcode,barcodePackConflict} from './catalog-reconcile-v260.mjs';
import {mountAdvancedAI,automaticCatalogImage,neuralProductUpscale,aiHealthMarkup,clearAIWork,automaticReceiptOCR,repairCatalogNeural} from './advanced-ai-ui-v205.mjs?v=57400';
import {similarProducts,cacheAudit,catalogExport,validateCatalogExport,stockAttention} from './roadmap-operations-v195.mjs';
import {rememberOfflineAccount,forgetOfflineAccount,offlineAccount,rememberOfflinePage,offlinePage,clearReceiptSnapshot,warmReceiptSnapshot} from './offline-resilience-v184.mjs?v=49000';
import {listGCashDrafts} from './offline-gcash-v134.mjs';
import {uiIcon} from './ui-icons-v182.mjs';
import {requiresOriginalPhoto,isImmutableCatalogAsset} from './cutout-integrity-v170.mjs?v=56200';
import {openProductOrbit,mountVirtualCatalog,virtualChunks,bindStockFilter,bindManagementFilters,configureLegacyAssets,warmLegacyAssets} from './product-studio-v363.mjs?v=104900';
import {imageHealth,validCutoutBlob,railProducts,bindCatalogRails,clearRailPositions,prepareStudioCutout,photoAlphaKind,photoBlobAlphaKind,sensitivePhotoName,summarizeCatalogImageAudit,prepareProtectedCatalogPhoto,prepareCatalogSubject,prepareMarkedCatalogSubject,compareCatalogCutout,recoverStudioCatalogPhoto,protectedPhotoReport,recordedPackConflict,cropCatalogRegion,inspectCatalogCandidate,catalogGeminiPass,prepareWhiteStudioPhoto,prepareHaloCorrectedPhoto} from './catalog-media-v169.mjs?v=60100';
import {catalogSearchScore,stockInsights} from './business-intelligence-v168.mjs';
import {gcashOverviewMarkup,mountGCashOverview} from './gcash-overview-v106.mjs?v=150';
import {workspaceFor,pagesFor,homeFor,operationCounts} from './workspace-v104.mjs?v=105';
import {gcashPage,mountGCash,captureUnverifiedDraft,restoreUnverifiedDraft} from './gcash-v103.js?v=104900';
import {checkReceiptSize,receiptImage,receiptReader,supplierDraftId,enhancedReceiptText,warmReceiptReader,captureReceipt} from './receipt-media-v126.mjs?v=283';
import {primeReceiptOCR,setReceiptScope} from './ocr-pool-v283.mjs';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.90.1';
import {basePhotoUrl,photoRevision,revisedPhotoUrl as originalRevisedPhotoUrl,approvedPhotoChoice,matchingPhotoBackupPath,matchingAutoPhotoBackupPath,matchingStoredPhotoPath} from './catalog-photo-revision-v177.mjs?v=54000';
import {validGtin, barcodeEquivalent, canonicalPack, verifyCandidate, prepareProductPhoto, prepareOnlineCatalogPhoto, catalogRepairProfile} from './product-tools.js?v=380';
import {CATEGORY_ORDER,categoryOf,groupCatalog,suggestCategory,bestCatalogDisplay} from './catalog-tools.js?v=168';
import {cropAvatar} from './avatar-crop.js';
import {addReferenceEvidence, extractPack, fetchReferenceDetails, referencePrice, referencePriceDate, resolveImageLink, safeReferenceUrl, safeRetailProductImage, searchPublicProducts,cachedPublicResults} from './product-assist.js?v=59900';
import {precacheProductImages as queueProductImageWarm} from './offline-evidence-v68.mjs?v=104900';
import {saveCatalogSnapshot,readCatalogSnapshot,removeCatalogSnapshot,chooseCatalogSnapshot,prepareLocalEngines} from './offline-catalog-v134.mjs';
import {queueReceipt,readReceipts,deleteReceipt,ownerSnapshot,offlineStock,allowedOfflinePage,markReceiptError,saveReceiptOcr} from './offline-store-v127.mjs?v=52200';
import {readinessCounts,catalogHealth,batchPlan,withAccountLock,keepPendingSales} from './operations-reliability-v128.mjs?v=131';
import {resolveProductPhoto,locallySavedPhoto,googleImageVerificationUrl} from './product-photo-recovery-v70.mjs';
import {assessProductImage,photoQualityScore,approvedFactsImage,auditFactsImage,factsImage} from './product-photo-quality-v68.mjs?v=45002';
import {captureProductFrame, photoQuality, readBarcodeFromPhoto, readProductLabel, parseProductLabel, scanQualitySampler,warmOfflineBarcodeReader} from './scan-assist.js?v=45003';
import {openProductProposal} from './staff-product-drafts.js?v=104900';
import {saveEstimateDraft,listEstimateDrafts,syncEstimateDrafts,countEstimatePackHolds,estimateNeedsPackReview,resolveEstimatePackHold} from './offline-estimates-v129.mjs?v=104900';
import {saveStockCount,listStockCounts,removeStockCount,syncStockCounts} from './stock-reconciliation-v130.mjs';
import {bakeryJournalMarkup,bindBakeryJournal,syncBakeryRecords} from './bakery-journal-v132.mjs';
import {postedUnitEvidence,receiptSuggestions,receiptArithmeticHints,costComparison} from './receipt-cost-assist.js?v=49';
import {createSavedBarcodeScans, savedBarcodeKey} from './saved-barcode-scans.js?v=48700';
import {rankBrandDirectory} from './brand-directory-v57.js';
import {inferredCatalogPatch,needsCatalogAudit} from './catalog-smart-v61.mjs';
import {packagingMath,interpretReceiptLine,duplicateAudit,dailyDemand,storeInsights,parseCSV,previewBulkRows,printLabelHtml} from './smart-operations-v62.mjs';
import {packagingEvidence,findMatchingReceiptLine,detectReceiptPrice} from './smart-packaging-v63.mjs?v=50600';
import {approvedCatalogMatch,approvedScanMatch} from './catalog-identity-v65.mjs';
const config=window.JOHAIRAH_CONFIG||{};
const configured=config.url?.startsWith('https://') && config.publishableKey && !config.publishableKey.startsWith('REPLACE_');

// Keep access checks authoritative; recover from slow reads without clearing the user's saved records.
function entryDeadline854(promise,ms,label){
 let timer;return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+' timed out. Check your connection and retry.')),ms)})]).finally(()=>clearTimeout(timer));
}
function entryNotice854(message){
 const node=document.querySelector('#entryBootStatus854');if(node)node.textContent=message;
 const login=document.querySelector('#loginStatus854');if(login)login.textContent=message;
}
async function authFetch854(input,init){
 const url=new URL(typeof input==='string'||input instanceof URL?input:input.url,location.origin);
 if(!url.pathname.startsWith('/auth/v1/'))return fetch(input,init);
 const controller=new AbortController(),signal=init?.signal||(input instanceof Request?input.signal:null);
 const relay=()=>controller.abort(signal?.reason);if(signal?.aborted)relay();else signal?.addEventListener('abort',relay,{once:true});
 const timer=setTimeout(()=>controller.abort(),20000);
 try{return await fetch(input,{...init,signal:controller.signal})}finally{clearTimeout(timer);signal?.removeEventListener('abort',relay)}
}
function bindLogin854(){
 const el=document.querySelector('#loginform');if(!el||el.dataset.bound854)return;el.dataset.bound854='1';
 el.addEventListener('submit',async e=>{
  e.preventDefault();if(state.busy)return;const x=form(el),button=el.querySelector('button[type=submit]'),status=el.querySelector('#loginStatus854');
  state.busy=true;if(button)button.disabled=true;el.setAttribute('aria-busy','true');if(status)status.textContent='Signing in securely…';
  try{
   const {error}=await db.auth.signInWithPassword({email:String(x.email||'').trim(),password:x.password});if(error)throw error;
   if(status)status.textContent='Verifying your account and loading your store…';await refreshAuth();
   if(el.isConnected&&status)status.textContent='Unable to open your store. Check your connection and retry.';
  }catch(error){if(status&&el.isConnected)status.textContent=errorMsg(error);warn(errorMsg(error))}
  finally{state.busy=false;if(el.isConnected){el.removeAttribute('aria-busy');if(button)button.disabled=false}}
 });
}

const db=configured?createClient(config.url,config.publishableKey,{auth:{persistSession:true,autoRefreshToken:navigator.onLine},global:{fetch:authFetch854}}):null;
configurePhotoCPU(async()=>{const session=(await db?.auth.getSession())?.data?.session;return session?.access_token?{token:session.access_token,key:config.publishableKey}:null;});
const $=s=>document.querySelector(s);
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const peso=n=>'₱'+(Number(n)||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtDate=s=>s?new Date(s).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}):'—';
const state={user:null,profile:null,page:'dashboard',products:[],brandReferences:[],packagingRules:[],suppliers:[],stock:[],costs:[],purchases:[],purchaseItems:[],sales:[],saleItems:[],saleCosts:[],priceHistory:[],cart:[],search:'',lookup:null,selectedPurchase:null,notice:'',busy:false,scanning:false,setupOpen:null,authTab:'login',authMessage:'',activateType:'owner',team:[],staffInvites:[],newStaffCode:null,externalResults:[],externalLoading:false,externalError:'',externalQuery:'',ocrText:'',aiSuggestions:[],cameraMessage:'',scanPreviewUrl:null,scanPreviewPending:false,mobileNavOpen:false,refunds:[],refundItems:[],refundCodeConfigured:false,referenceIndex:null,staffEstimate:null,publicSources:[],publicStatus:'',discoveries:[],discoverySources:[],discoveryMatches:[],staffEstimateRecords:[],selectedDiscovery:null,discoveryFilter:'published',discoverySaveNotice:'',reviewLastRead:'2000-01-01T00:00:00Z',offline:false,cacheAsOf:null,productPhotos:[],activeProductPhoto:null,photoProcessing:false,cutoutCache:new Map(),scanIdentity:null,aiReference:null,staffCatalogSearch:'',staffCatalogCategory:'All',ownerCatalogCategory:'All',ownerCatalogArchivedOnly:false,ownerCatalogVisible:24,staffCatalogVisible:24,scanPhotoFile:null,scanFeedback:'',smartCatalogMessage:'Smart checks enabled'};
let closeScanner897=null;
const adaptive891=createAdaptive891(),feedback892=createFeedback892({vibrate:kind=>nativeHaptic(kind)});
const heldCarts871=createDeviceQueue882({legacy:createTabQueue875()}),rush872=createRush872();let rushTimer872=0;
window.JohairahOfflineUserId=()=>state.user?.id||'';
window.JohairahOfflineActive=()=>state.offline;
const icon={dashboard:'▦',products:'▤',suppliers:'♧',receipts:'▧',pricing:'₱',inventory:'▣',compare:'↗',sales:'▥',lookup:'▦',checkout:'◫',transactions:'◷',team:'♟',smart:'✦',profile:'♙'};
const title={admin:'Operations center',gcash:'GCash Validator',catalog:'Staff catalog',discoveries:'Product review',dashboard:'Overview',products:'Product catalog',suppliers:'Suppliers',receipts:'Supplier receipts',pricing:'Selling prices',inventory:'Inventory',compare:'Supplier comparison',sales:'Sales & profit',lookup:'Price lookup',checkout:'Cashier',transactions:'My transactions',team:'Team & access',smart:'Smart operations',profile:'My profile'};
const owner=()=>state.profile?.role==='owner';
const workspaceKey=id=>'jhb-workspace-v104:'+String(id||'');
const selectedWorkspace=()=>workspaceFor(state.profile?.role,state.workspace);
function restoreWorkspace(){state.workspace='admin';if(owner()&&state.user?.id)try{state.workspace=workspaceFor('owner',localStorage.getItem(workspaceKey(state.user.id)))}catch{}}
function switchWorkspace(){
 if(!owner()||state.busy)return;
 const next=selectedWorkspace()==='admin'?'owner':'admin';
 state.workspace=next;
 try{localStorage.setItem(workspaceKey(state.user.id),next)}catch{}
 state.page=state.offline?'lookup':homeFor('owner',next);state.mobileNavOpen=false;state.search='';state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;
 onlineController?.abort();clearTimeout(onlineTimer);clearScanPhoto();lastRenderedPage=null;lastNavScrollTop=0;lastSidebarScrollTop=0;
 const oldNav=$('#mainSidebar .nav'),oldSidebar=$('#mainSidebar');if(oldNav)oldNav.scrollTop=0;if(oldSidebar)oldSidebar.scrollTop=0;
 render();
}
function workspaceSwitch(){
 if(!owner())return '';
 const target=selectedWorkspace()==='admin'?'Owner':'Admin';
 return '<button type="button" class="btn outline workspace-switch" aria-label="Switch to '+target+'" title="Switch to '+target+'" data-workspace-switch '+''+'>'+uiIcon('switch')+'<span>Switch to '+target+'</span></button>';
}
window.JohairahBrandDirectory=()=>state.brandReferences;
const savedBarcodeScans=createSavedBarcodeScans({
 db, account:()=>state.profile?state.user:null,
 isApprovedBarcode:code=>state.products.some(p=>p.active!==false&&!p.merged_into&&validGtin(p.barcode)&&barcodeEquivalent(p.barcode,code)),
 catalogProducts:()=>state.products,
 onCatalogLinked:refreshCatalogLight,
 openProduct(id,opener){
  const product=productBy(id);
  if(!product||product.active===false)return warn('That catalog product is unavailable. Scan the item again to recheck it.');
  state.lookup=product;state.referenceIndex=null;state.activeProductPhoto=null;state.staffEstimate=null;
  showPriceDialog(opener);
 },
 useReference:(candidate,opener)=>addProductEstimate(opener,candidate)
});
const savedScansButton=()=>'<button type="button" class="btn outline saved-scans-button" data-saved-scans>'+uiIcon('scan')+' Saved scans <small></small></button>';
const CACHE_PREFIX='jhb-approved-offline-v8-';
const cacheKey=id=>CACHE_PREFIX+String(id||'');
function persistApprovedCache({coreOnly=false}={}){
 if(!state.user?.id||!state.profile||state.offline)return;
 try{const record={savedAt:new Date().toISOString(),userId:state.user.id,
  profile:{user_id:state.user.id,full_name:state.profile.full_name,role:state.profile.role,active:true},
  products:state.products.filter(p=>p.active!==false).map(p=>({id:p.id,name:p.name,sku:p.sku,barcode:p.barcode,brand:p.brand,aliases:p.aliases||[],pack_size:p.pack_size,unit:p.unit,category:p.category,category_manual:p.category_manual,merged_skus:p.merged_skus,image_url:p.image_url,image_source_url:p.image_source_url,image_url_locked:p.image_url_locked,photo_revision:p.photo_revision,image_backup_path:p.image_backup_path,auto_image_backup_path:p.auto_image_backup_path,auto_image_backup_source:p.auto_image_backup_source,auto_image_backup_revision:p.auto_image_backup_revision,updated_at:p.updated_at,description:p.description,selling_price:p.selling_price,active:p.active})),
  productPhotos:state.productPhotos.map(p=>({id:p.id,product_id:p.product_id,storage_path:p.storage_path,angle:p.angle,is_primary:p.is_primary})),
  brandReferences:state.brandReferences,backgroundPhotos623:backgroundPhotoAccount602===state.user.id?readyPhotoRows623([...backgroundPhotoRows602.values()],state.products):[],ownerData:owner()?ownerSnapshot(state):null};
  if(coreOnly&&owner())try{const previous=JSON.parse(localStorage.getItem(cacheKey(state.user.id))||'null');if(previous?.userId===state.user.id&&previous.profile?.role==='owner'&&previous.ownerData)record.ownerData=previous.ownerData;}catch{}
  // The localStorage copy is only a compatibility fallback. IndexedDB is durable across larger catalogs.
  const uid=state.user.id;record.coreOnly=coreOnly;if(!chooseCatalogSnapshot(uid,[record]))return;try{localStorage.setItem(cacheKey(uid),JSON.stringify(record))}catch{}
  void saveCatalogSnapshot(record).catch(()=>{});state.cacheAsOf=record.savedAt;
  precacheProductImages(state.products,state.productPhotos,db);scheduleCatalogMediaWarm();}catch{}
}
let authRefreshVersion=0;
function clearAccountRecords(){cashierBrowse906={category:'',page:0};closeScanner897?.();closeScanner897=null;adaptive891.clear();feedback892.clear();delete document.documentElement.dataset.livingEffects891;basketDraft880.clear(state.profile?state.user?.id:undefined);heldCarts871.clear(state.profile?state.user?.id:undefined);rush872.clear();clearTimeout(rushTimer872);clearTiming630();void setNativeBadge630(0);nativeDrafts623.clearScope(nativeScope610());backgroundPhotoRows602.clear();backgroundPhotoAccount602='';nativeCatalogLoading617=false;nativeTabs610.clear();configureLegacyAssets({});uiScroll.clear();previousUiPage='';previousUiScope='';clearVisualSync();clearGeminiHybrid();stopLocalReasoning();clearSyncGuards();clearAIWork();freeCloudHints.clear();clearRailPositions();catalogImageChecks.clear();photoJournal.clear();photoJournalAccount='';photoJournalWork=null;photoLocalRoute=false;mediaWarmRecent.clear();offlineCutoutMisses.clear();for(const visual of state.cutoutCache.values())if(String(visual).startsWith('blob:'))URL.revokeObjectURL(visual);state.cutoutCache.clear();catalogPreviewKinds.clear();catalogCutoutJobs.length=0;catalogQueuedUrls.clear();cutoutRetryAt.clear();cutoutRetryCount.clear();for(const k of ['products','productPhotos','brandReferences','suppliers','stock','costs','packagingRules','purchases','purchaseItems','sales','saleItems','saleCosts','priceHistory','team','staffInvites','refunds','refundItems','discoveries','discoverySources','discoveryMatches','staffEstimateRecords'])state[k]=[];state.cart=[];state.lookup=null;state.search='';state.externalResults=[];state.externalQuery='';state.offlineReport=null;state.selectedPurchase=null;state.refundCodeConfigured=false;state.reviewLastRead='2000-01-01T00:00:00Z';state.cacheAsOf=null;}
async function clearCatalogSnapshot(uid){if(!uid)return;clearReceiptSnapshot(uid);if(offlineAccount()===uid)forgetOfflineAccount();try{localStorage.removeItem(cacheKey(uid))}catch{}await removeCatalogSnapshot(uid).catch(()=>{});}
async function restoreOfflineCache(session,epoch=authRefreshVersion){
 if(!session?.user?.id)return false;
 const sessionActive=Boolean(session.access_token&&session.expires_at&&session.expires_at*1000>Date.now());
 if(!sessionActive&&navigator.onLine)return false;
 try{const uid=session.user.id;let fallback=null;try{fallback=JSON.parse(localStorage.getItem(cacheKey(uid))||'null')}catch{}
  const durable=await readCatalogSnapshot(uid).catch(()=>null);
  if(epoch!==authRefreshVersion)return false;
  const c=chooseCatalogSnapshot(uid,[durable,fallback]);if(!c)return false;
  if(state.user?.id!==session.user.id||state.profile?.role!==c.profile.role)clearAccountRecords();
  state.user=session.user;state.profile=c.profile;state.products=c.products;restoreWorkspace();
  state.brandReferences=Array.isArray(c.brandReferences)?c.brandReferences:[];
  state.productPhotos=Array.isArray(c.productPhotos)?c.productPhotos:[];backgroundPhotoRows602=new Map(readyPhotoRows623(c.backgroundPhotos623,state.products).map(r=>[r.product_id,r]));backgroundPhotoAccount602=uid;
  state.offline=true;state.cacheAsOf=c.savedAt;await hydratePhotoJournal();if(epoch!==authRefreshVersion)return false;scheduleCatalogMediaWarm();
  for(const key of ['suppliers','stock','costs','packagingRules'])state[key]=owner()&&Array.isArray(c.ownerData?.[key])?c.ownerData[key]:[];
  state.offlineReport=owner()?c.ownerData?.report||null:null;
  const page=offlinePage(uid);state.page=allowedOfflinePage(page,owner())?page:'lookup';state.search='';state.referenceIndex=null;state.lookup=null;
  queueMicrotask(()=>{precacheProductImages(state.products,state.productPhotos,db);void auditStoredFactsPhotoQuality()});return true;}catch{return false}
}
function nameTokens(x){return String(x||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean)}
function variantKey(x){return nameTokens(x).join('')}
function matchScore(a,b){
 const ca=String(a.barcode||''),cb=String(b.barcode||'');
 if(ca&&cb)return ca===cb?100:0;
 const sa=variantKey(a.pack_size||''),sb=variantKey(b.pack_size||'');
 if(sa&&sb&&sa!==sb)return 0;
 const ba=variantKey(a.brand||''),bb=variantKey(b.brand||'');
 if(ba&&bb&&ba!==bb)return 0;
 const an=new Set(nameTokens(a.product_name||a.name)),bn=new Set(nameTokens(b.product_name||b.name));
 if(!an.size||!bn.size)return 0;
 const common=[...an].filter(t=>bn.has(t)).length;
 const jaccard=common/(an.size+bn.size-common);
 return Math.round(jaccard*100)+(sa&&sb?3:0);
}
function savedMatchFlags(d){
 return (state.discoveryMatches||[]).filter(x=>x.discovery_id===d.id).map(x=>({
  ...x, item:x.match_kind==='catalog'?state.products.find(p=>p.id===x.match_id):visibleProductReviews().find(p=>p.id===x.match_id)
 })).filter(x=>x.item&&(x.match_kind==='catalog'?x.item.active!==false:x.item.status==='pending'))
 .sort((a,b)=>b.score-a.score).slice(0,6);
}
function matchFlagCount(d){return savedMatchFlags(d).length}
function similarDiscoveryCandidates(d){return visibleProductReviews().filter(x=>x.id!==d.id&&x.status==='pending')
 .map(x=>({item:x,score:matchScore(d,x)})).filter(x=>x.score>=68).sort((a,b)=>b.score-a.score).slice(0,4)}
function catalogDuplicateCandidates(d){return state.products.map(x=>({item:x,score:matchScore(d,x)})).filter(x=>x.score>=73).sort((a,b)=>b.score-a.score).slice(0,3)}
function priceRefsFor(d,refs){
 const size=variantKey(d.pack_size),used=refs.filter(r=>Number(r.reference_price)>0&&r.currency!=='USD'&&(!size||!r.observed_pack_size||variantKey(r.observed_pack_size)===size));
 const observations=used.filter(r=>r.price_kind==='observed');
 const suggested=used.filter(r=>r.price_kind==='suggested');
 const dated=observations.filter(r=>r.price_date).sort((a,b)=>String(b.price_date).localeCompare(String(a.price_date)));
 const first=dated[0],last=dated[dated.length-1];
 const priceShift=first&&last&&dated.length>1&&Number(last.reference_price)>0
  ?Math.round((Number(first.reference_price)/Number(last.reference_price)-1)*100):null;
 return {used,observations,suggested,priceShift,
  bigChange:priceShift!==null&&Math.abs(priceShift)>=10&&first.price_date!==last.price_date,
  latest:dated[0]||null};
}
const pendingStaffEstimates=()=>state.staffEstimateRecords.filter(row=>row.status==='pending').length;

let fallbackQuery='';
let scanSavedMessage='';
let externalStatus='';
const catalogCutoutJobs=[],catalogQueuedUrls=new Set(),catalogPreviewKinds=new Map();
const photoJournal=new Map();let photoJournalAccount='',photoJournalWork=null,photoLocalRoute=false;
let lastInteractive598=0;
for(const name of ['pointerdown','keydown','input','touchmove','wheel'])document.addEventListener(name,()=>{lastInteractive598=performance.now()},{passive:true,capture:true});
const foregroundQuiet598=()=>performance.now()-lastInteractive598>1000&&!navigator.scheduling?.isInputPending?.();
const photoActivity=()=>Boolean(foregroundQuiet598()&&state.profile&&!state.busy&&!state.scanning&&!document.hidden&&!['gcash','receipts','checkout'].includes(state.page)&&!document.querySelector('dialog[open],.modalcover')&&!document.activeElement?.matches('input,textarea,select'));
window.JohairahPhotoMaintenanceAllowed=()=>photoActivity()&&!state.offline&&navigator.onLine;
window.JohairahPhotoStatus=source=>{const row=photoJournal.get(source);return row?{status:row.status,kind:row.kind||'',nextAttempt:row.nextAttempt||null}:null};
function sourceProductIds(source){return state.products.filter(p=>p.active!==false&&!p.merged_into&&(selectedApprovedPhoto(p).url===source||revisedPhotoUrl(p.image_url,p)===source||photoGallery(p).some(photo=>revisedPhotoUrl(photo.url,p)===source))).map(p=>p.id)}
function photoSources(){const urls=new Set();for(const p of state.products.filter(p=>p.active!==false&&!p.merged_into)){const chosen=selectedApprovedPhoto(p).url;if(chosen)urls.add(chosen);for(const angle of photoGallery(p))if(angle.url)urls.add(revisedPhotoUrl(angle.url,p));if(p.image_url)urls.add(revisedPhotoUrl(p.image_url,p));}return [...urls].filter(u=>/^https:\/\//i.test(u));}
async function hydratePhotoJournal(){const uid=state.user?.id,epoch=authRefreshVersion;if(!uid)return;if(photoJournalWork?.uid===uid&&photoJournalWork.epoch===epoch)return photoJournalWork.job;if(photoJournalAccount===uid)return;
 const current=()=>state.user?.id===uid&&authRefreshVersion===epoch;
 const job=(async()=>{const [records,route]=await Promise.all([photoDB.list(uid).catch(()=>[]),localPhotoRouteAvailable()]);if(!current())return;photoLocalRoute=route;photoJournalAccount=uid;for(const r of records){photoJournal.set(r.source,r);if(r.issue)catalogImageChecks.set(r.source,r);if(r.repairVersion===597&&r.nextAttempt!=null)cutoutRetryAt.set(r.source,r.nextAttempt);else if(r.repairVersion===597&&r.status==='owner-review'&&!r.kind)cutoutRetryAt.set(r.source,Infinity);else if(r.repairVersion===597&&r.status==='failed')cutoutRetryAt.set(r.source,r.nextAttempt||0)}
 // Use a stable local URL for every accepted stored preview. No source downloads,
 // image decoding, or segmentation on page entry. Older validated V523 entries
 // without kind metadata are adopted lazily from their actual blob.
 try{const storage=await caches.open(PRODUCT_CUTOUT_CACHE);const keys=new Set((await storage.keys()).map(k=>k.url));const sources=photoSources().filter(u=>keys.has(productCutoutCacheKey(u).url)&&!requiresOriginalPhoto(basePhotoUrl(u)));for(let i=0;i<sources.length&&current();i+=12){await Promise.all(sources.slice(i,i+12).map(async u=>{if(catalogSourceLocked(u)||catalogProductForSource(u)&&!qcVerifiedRecord(photoJournal.get(u)))return;const cached=await readLocalPreview(storage,u);if(!cached||!current())return;const kind=cached.headers.get('X-JHB-Photo-Kind')||photoJournal.get(u)?.kind;if(route&&['transparent','preserved'].includes(kind)){const local=productCutoutCacheKey(u).url;catalogPreviewKinds.set(local,kind);state.cutoutCache.set(u,local)}else{const blob=route?null:await cached.blob();if(!current())return;const resolved=kind==='transparent'?'transparent':'preserved',visual=route?productCutoutCacheKey(u).url:makeCatalogPreview(blob,resolved);catalogPreviewKinds.set(visual,resolved);state.cutoutCache.set(u,visual);if(!photoJournal.has(u)){const row={key:photoKey(uid,u),account:uid,source:u,productIds:sourceProductIds(u),status:'prior-preview',issue:'owner-review',kind:resolved,reason:'Prior preview; exact source comparison not recorded',at:Date.now()};photoJournal.set(u,row);catalogImageChecks.set(u,row);void photoDB.put(row).catch(()=>{})}}}));}}catch{};})();photoJournalWork={uid,epoch,job};try{await job}finally{if(photoJournalWork?.job===job)photoJournalWork=null}}
async function savePhotoRecord(uid,source,record,current=()=>state.user?.id===uid){if(!current())return;const row={...record,key:photoKey(uid,source),account:uid,source,productIds:sourceProductIds(source)};photoJournal.set(source,row);if(row.issue)catalogImageChecks.set(source,row);await photoDB.put(row).catch(()=>{})}

// Distinguish usable cutouts from offline-only opaque crops. Never let a
// crop-only preview prevent a fresh online attempt.
function makeCatalogPreview(blob,kind){const url=URL.createObjectURL(blob);catalogPreviewKinds.set(url,kind);return url}
// V558: actual source-checked catalog assets. An owner change invalidates this exact mapping.
const catalogRepairedAssetsV558=new Map([["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYcvqJYJtfDcGVwuA4AX1PfI9xABIvbUx8FHoxhryS7A&s",{"id":"d5b3fbc6-5879-4e74-b0ae-16f5667cf3fa","barcode":"4806506319556","pack":"15pc","file":"d5b3fbc6-5879-4e74-b0ae-16f5667cf3fa-8e75545209be.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEMqAfoG58K80JmFZxlOSm2sMlq5l9-jxsbJiQEUAH1A&s",{"id":"4df68812-bbf1-42d8-b10a-26aa1b977f4f","barcode":"4800361428545","pack":"110g","file":"4df68812-bbf1-42d8-b10a-26aa1b977f4f-38db6ab9415d.webp"}],["https://cdn.store-assets.com/s/377840/i/106469817.jpeg",{"id":"141b6987-5a71-482b-9006-a060efb44e28","barcode":"4800361427906","pack":"110g","file":"141b6987-5a71-482b-9006-a060efb44e28-1f0498d8da4d.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjH6xK6-ljclM4MrrrAa8YrrTjKco-mG6tNwUPISqWrQ&s=10",{"id":"6bedea7a-4338-4984-b992-53b65b8d4d95","barcode":"8885013130676","pack":"65ml","file":"6bedea7a-4338-4984-b992-53b65b8d4d95-aa2d38de6c25.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgk23ey3122c7ebSPToWm06FYuDXxUhhlcQ9RRyI3B_g&s=10",{"id":"ccc797f2-982e-4ac4-9f06-4cf6319ef28c","barcode":"8885013131123","pack":"70ml","file":"ccc797f2-982e-4ac4-9f06-4cf6319ef28c-ddb69712d4f4.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhos1zOJPJxSs4vmzwV76nsm_bUah1Hs22GdHi126U9A&s=10",{"id":"5065ab2f-1569-4644-bf3c-6a6408947482","barcode":"8997033170164","pack":"65g","file":"5065ab2f-1569-4644-bf3c-6a6408947482-5855d9e73fba.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_eiPgjktY8vFuzaCC78pKOEaCpXk99yugVkcdCoLTMg&s=10",{"id":"277b5d7d-aa1d-4b2b-b76a-7d1d45c08294","barcode":"4800022930318","pack":"450g","file":"277b5d7d-aa1d-4b2b-b76a-7d1d45c08294-cc94c7816bb8.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA7_TJFiD9nsl22F8bL1tVXb_POre_DgsMeStVCmyMjw&s=10",{"id":"584d1908-ac10-42e0-ab39-3aca3a09a4e1","barcode":"6920354817724","pack":"40 g","file":"584d1908-ac10-42e0-ab39-3aca3a09a4e1-e075e5da1d96.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLW2fOTSvBaWdRnANlM7ktzjcN4-CAcxxN8KZzzNzaZw&s=10",{"id":"d882bef4-800d-482f-ab8e-c18d9a961608","barcode":"4800361388771","pack":"680g","file":"d882bef4-800d-482f-ab8e-c18d9a961608-a37fa3c02431.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoszG1YT6GlvKic3_kCd8dkgTKhCDKGT_b6SWNkYfxZg&s=10",{"id":"66dab855-0fd3-49ab-b3f3-62328b781b11","barcode":"8801073113893","pack":"130g","file":"66dab855-0fd3-49ab-b3f3-62328b781b11-52ece6a9398f.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIbc6XotjWYNoSl9ZmKF0ox4keYgEIeP5zb80vM4IQhg&s",{"id":"83cc52e6-50c2-4f42-b3e9-5ff5c0e6e720","barcode":"8801073115514","pack":"135 g","file":"83cc52e6-50c2-4f42-b3e9-5ff5c0e6e720-c5c3c68f9153.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSO5-yLa6d4fCGNP0IehVKAXsiik4xp46cuQUpsXaxVww&s=10",{"id":"d87a1021-8d01-4891-ba0c-4eecbef044e2","barcode":"","pack":"75ml","file":"d87a1021-8d01-4891-ba0c-4eecbef044e2-18eed5aa2044.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROm3fC30AAxDK5EavtR-nKSqY7Yb5k-fPjWz5SCnDOng&s=10",{"id":"dfc82348-9ce2-4ff8-b674-68781fd6743d","barcode":"4800086043627","pack":"","file":"dfc82348-9ce2-4ff8-b674-68781fd6743d-0236843bf10c.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcgpHO6gUE174FwI7bX8XAj_7nXH9z43ozQFZPHMj9NA&s=10",{"id":"2113f017-e7fa-46a2-9785-273b2885ec1f","barcode":"4800086034670","pack":"","file":"2113f017-e7fa-46a2-9785-273b2885ec1f-c993baddbf46.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzr4tY2jUajPA6EUq9sFypQjjBslJbZs7eRjzBamWlUA&s=10",{"id":"fdd0498e-d1ee-4ac3-b833-6181cdb1e217","barcode":"4801668603659","pack":"30g","file":"fdd0498e-d1ee-4ac3-b833-6181cdb1e217-5b9c39e0f70a.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPpFgeghIOjrZj2LepEPYKFHB6dTKdMfvNRC9NjDoo1g&s=10",{"id":"9168121b-6292-4a30-accc-2234d6055a98","barcode":"","pack":"220ml","file":"9168121b-6292-4a30-accc-2234d6055a98-a7d017aa6db7.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCTcqTc-wBql3eIrSs3SWW2SXKoKdIV25ZqBNpalYkew&s=10",{"id":"718fdf53-bff2-4dc3-a707-546fe07b5a2e","barcode":"8996001440124","pack":"40 g","file":"718fdf53-bff2-4dc3-a707-546fe07b5a2e-8c33277554b0.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7ySnlwdJPaOb0T9n1DG0rI6EyiELNqOmlXzMF2vWL9w&s=10",{"id":"ac2362cf-bb4e-48a2-ad52-109b6f9ffea5","barcode":"4806527717409","pack":"237ml","file":"ac2362cf-bb4e-48a2-ad52-109b6f9ffea5-097e40195b4d.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSP5BOx_8Qn27GRGh2YhPuUTdER0_qbQeLPFOqjel0Acw&s=10",{"id":"9b0718f5-82aa-4a63-9dc1-0b6144e18c39","barcode":"","pack":"500ml","file":"9b0718f5-82aa-4a63-9dc1-0b6144e18c39-582146dcaeb9.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgj7uRo1Vuf96bRp09BEx4WUWVcYVnBAFg0G9BggKJsQ&s=10",{"id":"757850bf-406e-4172-af0a-e46a8580c377","barcode":"8998866602389","pack":"1pc","file":"757850bf-406e-4172-af0a-e46a8580c377-671ce6863c93.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeUeojnExjx8222uDnKXBGJGC9QyKYaI8EUoQQiCZnHg&s",{"id":"1e8a7920-984e-4411-a229-9e23d283c454","barcode":"4807770500008","pack":"225mL","file":"1e8a7920-984e-4411-a229-9e23d283c454-82c8124977a8.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTc62JE09OEl8XY1wQPza1VUEtc-AOSh2nuyemY4YTUQ&s=10",{"id":"53975f76-83aa-47cf-9aaa-6d416a0c2c9a","barcode":"0750515021228","pack":"25 g","file":"53975f76-83aa-47cf-9aaa-6d416a0c2c9a-7e4995906ebb.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEnuA8_Cwm-XkN6TuMnR3PvJ1XsMB0hVkniucEW12Bqw&s=10",{"id":"f76c125f-ed3b-4f66-9d31-49ecd3c107b8","barcode":"4806541260110","pack":"220ml","file":"f76c125f-ed3b-4f66-9d31-49ecd3c107b8-7d7cb357face.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRO0Fe6jbPcfGvjrIEORGIP0R403EzvGtxJcA0j853Y0g&s",{"id":"af4d8d5f-c852-42ab-a150-64cd9b194a7f","barcode":"4800888602268","pack":"220 mL","file":"af4d8d5f-c852-42ab-a150-64cd9b194a7f-18b584c71c44.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9ODhnePn78iA0bwvvYFXcsQz8DBxFsEmSBa01mGHEQg&s=10",{"id":"a857cdb9-9a07-4ca9-adef-e8666ced16d8","barcode":"","pack":"100ml","file":"a857cdb9-9a07-4ca9-adef-e8666ced16d8-35fe462cf028.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRwy0jIkzHfWKoArGfGZWzt7pxdTAuXOXXg2VOelhQ8g&s=10",{"id":"b5ee2d2a-eb2a-435c-9a73-9d530b98ba07","barcode":"4807770272653","pack":"40 g","file":"b5ee2d2a-eb2a-435c-9a73-9d530b98ba07-a8616c23c339.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQb-NHfbmYY-hK9cMx7ulvtO11Ws6oJwCI78bjgDnr9FQ&s=10",{"id":"5920fe6f-111f-44c0-9036-549add8be2c8","barcode":"4807770270123","pack":"60g","file":"5920fe6f-111f-44c0-9036-549add8be2c8-c938c1614f5f.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwW2pxa6IBHmLOavbU3TO6FIM2313D8qqVSAj7x-Sngg&s=10",{"id":"788bb225-7261-4238-906d-eb40961e2ef6","barcode":"4801668606865","pack":"200g","file":"788bb225-7261-4238-906d-eb40961e2ef6-ea3816ee8782.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTP4rwpa6wmVA21zrgBUeIoI-DkvrX5tZSmqdySD2Gu-Q&s=10",{"id":"63248381-607b-4612-a003-5da45e549f88","barcode":"9556001128836","pack":"79g","file":"63248381-607b-4612-a003-5da45e549f88-60ebc75f9916.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNb3wP4oSIBcPEpOBTO1mWC2nBsNTWDeF2cIalAmmU1Q&s",{"id":"ba75b22a-c170-42fb-abb3-5eb16a622e22","barcode":"4800361419642","pack":"128 g","file":"ba75b22a-c170-42fb-abb3-5eb16a622e22-5bc86c5a0d31.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrW1v758BwiaPbVD23T41e3DR3VHy4RSsp1RjTTJjeuQ&s=10",{"id":"9d07034e-6c8c-4af4-bec6-439d325adf86","barcode":"4806510850199","pack":"390g","file":"9d07034e-6c8c-4af4-bec6-439d325adf86-bb371c974a12.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUCNSxtHDk21yYSgFVy8bL-KCWOcInGKdzNnfnQ8YgMg&s=10",{"id":"50d9de11-78b8-4fca-886f-7116a9dc6edf","barcode":"","pack":"98g","file":"50d9de11-78b8-4fca-886f-7116a9dc6edf-a9990ce47b27.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLHqC64UzAx7EZPVR-qjdu1S9WPa2kmw0KsC69wpGaFA&s=10",{"id":"604a9b0f-de7b-4506-851a-b5f01622f694","barcode":"4807770273247","pack":"4 g","file":"604a9b0f-de7b-4506-851a-b5f01622f694-ab8f0260f800.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyBB00-_ySMJkQYLulcUSgj2KFXAZGhE8d9mJ8ClyNqw&s=10",{"id":"8511a3b3-4318-45ac-b247-b75684e4a3b6","barcode":"","pack":"50g","file":"8511a3b3-4318-45ac-b247-b75684e4a3b6-7371cbfd8f00.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRncc4RsY_-oYjUEVA5ANbf5dlVxT0VInD0PC9wETRsEg&s=10",{"id":"3ff1c12b-cbf2-4d49-b390-2da1bd2b200f","barcode":"4807770275586","pack":"","file":"3ff1c12b-cbf2-4d49-b390-2da1bd2b200f-b483ab406ca7.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqLWPdMAJU0svab5f4IjUK_turge3RxY-TlAzw1Sy9Cg&s=10",{"id":"6087f4dc-03c0-47a2-bf68-6b15975e5bfd","barcode":"787416695951","pack":"20s","file":"6087f4dc-03c0-47a2-bf68-6b15975e5bfd-ab91d6177703.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqU0yhIgQ44wFQYJwhnK6uqykUJFL6-MyIoCXoqzVSzQ&s=10",{"id":"78f7908a-720f-4158-a512-4fa084413320","barcode":"4800016111051","pack":"","file":"78f7908a-720f-4158-a512-4fa084413320-59447cd81fc0.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQkYtDSE8CDrXAWqRJu7IgudxX7LleubMK7jbdBnge0KQ&s=10",{"id":"1f64a12f-b2fc-4a25-b575-a78437354646","barcode":"4800017901903","pack":"200 g","file":"1f64a12f-b2fc-4a25-b575-a78437354646-f7062cee31c5.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1UcuRvZuzlQdUOfA37NZPDj7eIXYE6SzmFTCgds0OZw&s",{"id":"b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd","barcode":"4800473001124","pack":"1.8 liters","file":"b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd-529668398e39.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR54X2F8-RH_ujeEgi-HL7HqKG35HXFAaGyyVCFKMVEbw&s=10",{"id":"8d494fd7-9673-43ca-a49f-5308551160a0","barcode":"4800110098715","pack":"1.6kg","file":"8d494fd7-9673-43ca-a49f-5308551160a0-40328b448373.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeJTnBaOQ0XOcidfJXH51fEdAR9M94YblravTsQ2CeuA&s=10",{"id":"f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1","barcode":"","pack":"180mL","file":"f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1-fda4e09bc46f.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIzrNhEssIaurD8Qt4qwo7bGytLS1ftVryKfFnFgzQ0g&s=10",{"id":"5211afbe-65df-4bb8-bf13-2b5f12f25c95","barcode":"4806513742156","pack":"140g","file":"5211afbe-65df-4bb8-bf13-2b5f12f25c95-7d9dc4bfe6c4.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQA-NeDNJv5gwa5jearbOVLLFyh0JxpUdgyZt3hAUFpeQ&s=10",{"id":"5c148bd6-854f-4588-ba95-086dfd145c7c","barcode":"4806513740855","pack":"140g","file":"5c148bd6-854f-4588-ba95-086dfd145c7c-10687be05b5b.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKmACCNYGitHa_pRmHS82-h-tzZWhkxgTUD9Zl8TVBLA&s=10",{"id":"3b09780d-4a4f-444d-bb6e-510b768d7731","barcode":"4800086049698","pack":"1.25l","file":"3b09780d-4a4f-444d-bb6e-510b768d7731-b6aa9a2cd30c.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7x8JEepQ2qz-dRN19_O1VmfacJXxXEEQ5GGXH-9-pmQ&s=10",{"id":"93f676d4-b883-42bb-9444-ff72f794cacd","barcode":"4806506318832","pack":"8 pads","file":"93f676d4-b883-42bb-9444-ff72f794cacd-937cc2cc48fb.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcRiQ1qHsJRwgTJKLwzlhLHouBamLyeDR2rR97c8tj-g&s=10",{"id":"4e8c4626-1f98-4422-bc80-96f0f16f346a","barcode":"4800365671299","pack":"300g","file":"4e8c4626-1f98-4422-bc80-96f0f16f346a-4744cec0fa99.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaHvcGhzqHIU4doIQpZOnOZDbT2P6RjX80-bDeu6qsgA&s=10",{"id":"7291e505-2c91-46ed-99d6-5471237c6e0c","barcode":"","pack":"180mL","file":"7291e505-2c91-46ed-99d6-5471237c6e0c-24829974a8a1.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4PbLMwgwKBWIGpNcYXVO2IuXFVqiipDrjGRL6P59Jeg&s=10",{"id":"870d4a07-705d-4bcc-bcf5-152410b211e3","barcode":"4800344001949","pack":"200ml","file":"870d4a07-705d-4bcc-bcf5-152410b211e3-1fe4eab716e9.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhVHrWFTwRZ2QjqWOsIsRH3Zfb_dF4_dsjlsUc5oFKfQ&s=10",{"id":"4c05e690-d837-42f6-a2e7-8a4a304cd22a","barcode":"","pack":"250","file":"4c05e690-d837-42f6-a2e7-8a4a304cd22a-e6218326a7e2.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVvGdj482Bq_vSNjbJS0UVlJf3LYQHBfmi33BqcF2bhg&s=10",{"id":"a549ffbf-d586-42e9-895d-1ec26006b266","barcode":"4800888136688","pack":"360g","file":"a549ffbf-d586-42e9-895d-1ec26006b266-66c6f678023f.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4FlITaXYFuV61MlPjzgUvbD6pYaTqbXsMRUw5LkIhLA&s=10",{"id":"549650b7-e8ac-479b-bcdc-a736642e4d5e","barcode":"4800024038548","pack":"3kg","file":"549650b7-e8ac-479b-bcdc-a736642e4d5e-2a02b7344065.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPYpzf_kV6losHwI4lDGe2ooNuvmPLYUmhEJ0BM39oZw&s=10",{"id":"dda97531-4d72-41b8-9750-636a19e5f2c9","barcode":"8885013132304","pack":"110ml","file":"dda97531-4d72-41b8-9750-636a19e5f2c9-ae4a13833bdf.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbZ2dvXKf6RnoNRKdIhjB-WxHPXP0AlVNg6i0ym7f4TA&s",{"id":"40398a9b-39e1-4070-b88e-84442bc4e157","barcode":"8851028140047","pack":"300 ml","file":"40398a9b-39e1-4070-b88e-84442bc4e157-eef513885ea7.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvn4O_4KYxInoISziwTo-TZ7Nxtb2BzsQHB_1aH1_Mjg&s=10",{"id":"a5c2b069-d506-47f3-b3b3-07eed7334558","barcode":"4800017999801","pack":"410g","file":"a5c2b069-d506-47f3-b3b3-07eed7334558-b177dd2d13e8.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhtqnOqTytUZK2D2fpJ4F-SUcuO0uCO3Ee4QVXQfYzyQxFcGgWBAM4bPk&s=10",{"id":"1438e298-6e7f-4983-91ab-7c18c0cca98f","barcode":"","pack":"80 ml","file":"1438e298-6e7f-4983-91ab-7c18c0cca98f-41c96b08a001.webp"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS80C6XXcSY2NdKBcAMyxQWXAVQtUJH9hl2NRtxLSt4TQ&s",{"id":"34bcd979-feea-4965-8f3c-fa942c1ad0b3","barcode":"4800047841781","pack":"95ml","file":"34bcd979-feea-4965-8f3c-fa942c1ad0b3-24fc2a3cf1df.webp"}],["https://aice.co.id/cfind/convert/webp/thumb/images/cover_w420_h388_choco-crispy-420-x-388.png.webp",{"id":"0e2f47db-34f4-4d52-8255-8f5945de4c6a","barcode":"8885013130058","pack":"60g","file":"0e2f47db-34f4-4d52-8255-8f5945de4c6a-116de53e69f3.webp"}],["https://cdn.store-assets.com/s/377840/i/17695591.jpg",{"id":"162d2d70-fed0-4593-b311-6ba67cac5d76","barcode":"4801958395004","pack":"238g","file":"162d2d70-fed0-4593-b311-6ba67cac5d76-43fbbfe9120f.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/56756454..jpg",{"id":"36c9ebe9-7dcf-4f65-bdc3-126cc3145e27","barcode":"4800575884502","pack":"140ml","file":"36c9ebe9-7dcf-4f65-bdc3-126cc3145e27-e2b1f406a032.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/687456456.jpg",{"id":"ff3a1a97-7f59-4b39-81ff-f469f45fc464","barcode":"4800575884007","pack":"360ML","file":"ff3a1a97-7f59-4b39-81ff-f469f45fc464-b952b728a384.webp"}],["https://cdn.store-assets.com/s/377840/i/17381456.jpg",{"id":"1f0ce5e9-89fa-44c8-af6c-6cca30fde14e","barcode":"0748485800738","pack":"1 x 150g","file":"1f0ce5e9-89fa-44c8-af6c-6cca30fde14e-d02675861de0.webp"}],["https://cdn.store-assets.com/s/377840/i/17381474.jpg",{"id":"5a1f8e23-3661-435b-9e69-f38b069a019d","barcode":"0748485800431","pack":"150 g","file":"5a1f8e23-3661-435b-9e69-f38b069a019d-7533ec5bec0e.webp"}],["https://cdn.store-assets.com/s/377840/i/53411606.jpeg",{"id":"3a7657ce-11eb-4d3e-b827-1d60202e70ac","barcode":"4800361410892","pack":"300g","file":"3a7657ce-11eb-4d3e-b827-1d60202e70ac-04aabb8e5d88.webp"}],["https://media.staluciagrocers.com/products/4800011113937-LSLWMz7NpdcGJMQpAbeicwA18Wm2uM.jpg",{"id":"8e3eda57-606b-41c5-b66c-728abd204951","barcode":"4800011113937","pack":"60g","file":"8e3eda57-606b-41c5-b66c-728abd204951-305fe8fb5487.webp"}],["https://cdn.store-assets.com/s/377840/i/69937341.jpeg",{"id":"e158106e-0de8-40d1-be6f-2b0c4988c3b2","barcode":"0748485401492","pack":"33g","file":"e158106e-0de8-40d1-be6f-2b0c4988c3b2-8096234c92cc.webp"}],["https://images.openfoodfacts.org/images/products/480/001/606/8010/front_en.34.400.jpg",{"id":"c53e2695-9fd4-4c65-bbf3-ec54e1a95cd3","barcode":"4800016068010","pack":"230 ml","file":"c53e2695-9fd4-4c65-bbf3-ec54e1a95cd3-39bfd68baa63.webp"}],["https://images.openfoodfacts.org/images/products/074/848/510/0418/front_en.21.400.jpg",{"id":"7b56ab9a-bc99-41cd-994b-b5604bfffe13","barcode":"0748485100418","pack":"155 g","file":"7b56ab9a-bc99-41cd-994b-b5604bfffe13-1a3d8ab01ca7.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/78788544523.jpg",{"id":"d850cf64-cc00-4fb8-8c25-99a30fe1c45f","barcode":"0748485100401","pack":"155 g","file":"d850cf64-cc00-4fb8-8c25-99a30fe1c45f-5a15e226e645.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2021/11/5468787654.jpg",{"id":"d8cfcd06-7ceb-44a7-a4cf-02786fc4c326","barcode":"4800216121911","pack":"22g","file":"d8cfcd06-7ceb-44a7-a4cf-02786fc4c326-4015aadf657d.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2021/11/465465421.jpg",{"id":"32c8f6ec-27fe-4b25-8bb6-d2f9408f21f6","barcode":"4800016110528","pack":"90g","file":"32c8f6ec-27fe-4b25-8bb6-d2f9408f21f6-69becd730c75.webp"}],["https://images.openfoodfacts.org/images/products/480/001/664/1008/front_en.12.400.jpg",{"id":"33c9e86c-a288-4d90-9d5c-049e106f1c89","barcode":"4800016641008","pack":"1","file":"33c9e86c-a288-4d90-9d5c-049e106f1c89-76f2998724ac.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/06/1880.jpg",{"id":"5f279034-5b21-454a-9f47-484078e4fc36","barcode":"4800611546760","pack":"350mL","file":"5f279034-5b21-454a-9f47-484078e4fc36-46d747fa3c11.webp"}],["https://media.staluciagrocers.com/products/748485150079-Yu3KfwVxz15D2ikY3NHFhgqxbv1y3v.jpg",{"id":"22b3d24e-6fdf-4475-8938-b59e5ed7f06d","barcode":"0748485150079","pack":"200ml","file":"22b3d24e-6fdf-4475-8938-b59e5ed7f06d-49a4d6a01477.webp"}],["https://down-ph.img.susercontent.com/file/ph-11134207-7ras8-m1xlc0tpatet33",{"id":"c79bafbf-76c5-4e16-8c18-03d7e8702bc3","barcode":"4801981118502","pack":"290 mL","file":"c79bafbf-76c5-4e16-8c18-03d7e8702bc3-085c9fbaf9fb.webp"}],["https://media.staluciagrocers.com/products/4800086043306-yD0boKJPvqW1Yk3Rd4a7VrYt1HYEiv.jpg",{"id":"6a7e5111-e4ad-4cbd-b01f-23a937e20635","barcode":"4800086043306","pack":"110mL","file":"6a7e5111-e4ad-4cbd-b01f-23a937e20635-e5d992068ff0.webp"}],["https://cdn.store-assets.com/s/377840/i/59271416.jpeg",{"id":"090a8b9d-47f3-4e0a-9c14-9bff960540d3","barcode":"4800575144910","pack":"374g","file":"090a8b9d-47f3-4e0a-9c14-9bff960540d3-64a7c7cc353c.webp"}],["https://media.staluciagrocers.com/products/8888200606763-gBqdjFkxBVPLHg8pwCxEwieF0dE52X.jpg",{"id":"5d44a223-990f-4e55-9129-748bbe7efd93","barcode":"8888200606763","pack":"390g","file":"5d44a223-990f-4e55-9129-748bbe7efd93-3ad52b88678a.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/09/98768547564.jpg",{"id":"6046bb8a-6f96-4979-a10c-602741eb8224","barcode":"4800024015884","pack":"432g","file":"6046bb8a-6f96-4979-a10c-602741eb8224-1bf19ba96c42.webp"}],["https://media.staluciagrocers.com/products/4806527717607-cUUvuVhK9Qgi9YRrHgdEgFytcCpHpj.jpg",{"id":"c5f25298-379c-4850-9640-27f54d48f244","barcode":"","pack":"237ml","file":"c5f25298-379c-4850-9640-27f54d48f244-b4bbf100076c.webp"}],["https://images.openfoodfacts.org/images/products/480/019/413/6648/front_en.17.400.jpg",{"id":"a26180ea-a4bc-47a3-9dd3-4a8864c526b4","barcode":"4800194136648","pack":"22 g","file":"a26180ea-a4bc-47a3-9dd3-4a8864c526b4-c2e2846b49b0.webp"}],["https://media.staluciagrocers.com/products/4800016635250-idyiPl4fueEKxeqtfL3w50GKHn1a1K.jpg",{"id":"95a7c2cd-d133-4783-97be-911f8bb597b0","barcode":"4800016635250","pack":"90g","file":"95a7c2cd-d133-4783-97be-911f8bb597b0-74b8ebc7d7f4.webp"}],["https://media.staluciagrocers.com/products/4806527714163-E7uKzLkpuXjqq7I8JT0z6JpJ2ZlEUg.jpg",{"id":"b322b564-fedc-4250-8b3e-a7facf4c6383","barcode":"4806527714163","pack":"237mL","file":"b322b564-fedc-4250-8b3e-a7facf4c6383-64785f4fc94a.webp"}],["https://cdn.store-assets.com/s/377840/i/49282344.jpeg",{"id":"3c99cab2-12a6-42ef-a784-03a777fcd30d","barcode":"4800888600790","pack":"22g","file":"3c99cab2-12a6-42ef-a784-03a777fcd30d-318c306d3ebb.webp"}],["https://cdn.store-assets.com/s/377840/i/36124453.jpg",{"id":"b299de2a-2ada-4125-9f8c-ab911fcf3492","barcode":"8996001600597","pack":"180 mL","file":"b299de2a-2ada-4125-9f8c-ab911fcf3492-6648a2497557.webp"}],["https://images.openfoodfacts.org/images/products/899/866/600/1702/front_en.30.400.jpg",{"id":"46caaef6-0ba9-4992-a227-b4fa4929c608","barcode":"8998666001702","pack":"40 g","file":"46caaef6-0ba9-4992-a227-b4fa4929c608-4f2216eefdfd.webp"}],["https://media.staluciagrocers.com/products/4800888602275-7WUKp4O2hJmBN3Gr8UzCI6bnSe4Vxj.jpg",{"id":"2b506f65-266f-4e0c-a46b-bbfa6efea118","barcode":"4800888602275","pack":"220ml","file":"2b506f65-266f-4e0c-a46b-bbfa6efea118-6d249ed47b44.webp"}],["https://primomart.ph/cdn/shop/files/4800888607126_700x700.jpg?v=1754891011",{"id":"137e686f-3b54-4bc5-9ba0-5f79dada7961","barcode":"4800888607126","pack":"27 mL","file":"137e686f-3b54-4bc5-9ba0-5f79dada7961-7cf992f45b4d.webp"}],["https://images.openfoodfacts.org/images/products/480/777/027/2097/front_en.22.400.jpg",{"id":"93bbc158-2aab-4e29-8f29-081f39e41b8f","barcode":"4807770272097","pack":"50g","file":"93bbc158-2aab-4e29-8f29-081f39e41b8f-d97db89b1d07.webp"}],["https://images.openfoodfacts.org/images/products/480/777/027/0024/front_en.84.400.jpg",{"id":"db93a272-5ce8-4f69-9835-85b847d60878","barcode":"4807770270024","pack":"55 g","file":"db93a272-5ce8-4f69-9835-85b847d60878-6484bd5aaba4.webp"}],["https://images.openfoodfacts.org/images/products/480/777/027/4473/front_en.29.400.jpg",{"id":"db09e717-27f6-4e8f-817e-a3a0ddb90b8b","barcode":"4807770274473","pack":"120 g","file":"db09e717-27f6-4e8f-817e-a3a0ddb90b8b-642004c99dfd.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/87456456.jpg",{"id":"12662c74-a8f9-4eb4-9cd8-6b0607018158","barcode":"4807770270291","pack":"60g","file":"12662c74-a8f9-4eb4-9cd8-6b0607018158-3db29fee74d7.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/587456456.jpg",{"id":"8d318e07-844a-4af9-83a5-3bb9e91d1b35","barcode":"","pack":"60g","file":"8d318e07-844a-4af9-83a5-3bb9e91d1b35-132d853f0c17.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/54251321231.jpg",{"id":"accf6f29-ada4-4f5c-ab2d-7fa94f3bb03e","barcode":"","pack":"60g","file":"accf6f29-ada4-4f5c-ab2d-7fa94f3bb03e-321d2dd4010c.webp"}],["https://cdn.store-assets.com/s/377840/i/35555363.jpg",{"id":"c4dd69c3-2493-4797-aeed-2e160f2dc14c","barcode":"4801668607329","pack":"200g","file":"c4dd69c3-2493-4797-aeed-2e160f2dc14c-7a9866d8eb23.webp"}],["https://images.openfoodfacts.org/images/products/000/004/802/5522/front_en.56.400.jpg",{"id":"9aa4321d-f28b-4168-8d90-f703632a94cf","barcode":"48025522","pack":"8g","file":"9aa4321d-f28b-4168-8d90-f703632a94cf-245ab282f94b.webp"}],["https://down-ph.img.susercontent.com/file/ph-11134201-7r98w-lz4uj1x22iyi7c",{"id":"20e0b53a-8a86-4118-9e77-5e0d2d68cefa","barcode":"4806512230425","pack":"400g","file":"20e0b53a-8a86-4118-9e77-5e0d2d68cefa-bfab797ad6d2.webp"}],["https://images.openfoodfacts.org/images/products/480/001/611/0542/front_en.35.400.jpg",{"id":"b4054d27-74d5-40b7-adb4-e47df24c7f9a","barcode":"4800016110542","pack":"26g","file":"b4054d27-74d5-40b7-adb4-e47df24c7f9a-06939bb0b380.webp"}],["https://images.openfoodfacts.org/images/products/480/001/611/0511/front_es.28.400.jpg",{"id":"aed1306c-1a2c-407f-8811-a359335b70ab","barcode":"4800016110511","pack":"90g","file":"aed1306c-1a2c-407f-8811-a359335b70ab-393569d3f068.webp"}],["https://images.openfoodfacts.org/images/products/480/019/417/9881/front_fr.16.400.jpg",{"id":"9f0608c4-1164-465d-84ee-023765372ba9","barcode":"4800194179881","pack":"90g","file":"9f0608c4-1164-465d-84ee-023765372ba9-2b013f3de5ff.webp"}],["https://images.openfoodfacts.org/images/products/480/019/417/9898/front_en.17.400.jpg",{"id":"39e6a951-04c2-460a-b803-f8a01c49c1bc","barcode":"4800194179898","pack":"90g","file":"39e6a951-04c2-460a-b803-f8a01c49c1bc-4cacde0b591a.webp"}],["https://ever.ph/cdn/shop/files/100000074767-Mega-Sardines-in-Tomato-Sauce-5x155g-SAVE-210317.jpg?v=1616743581",{"id":"7e7c33d4-846a-4f7f-8a14-02109274fd58","barcode":"4806504719617","pack":"Bundle 5pcs","file":"7e7c33d4-846a-4f7f-8a14-02109274fd58-e3496a4d5859.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/megahot-2-scaled.jpg",{"id":"0c42de44-5c6a-4b68-b828-d739895bd507","barcode":"4806504710126","pack":"155g","file":"0c42de44-5c6a-4b68-b828-d739895bd507-5797c56bffa5.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/megagreen.jpg",{"id":"9600aa65-d98b-4612-8101-c5adba40e99f","barcode":"4806504710119","pack":"155G","file":"9600aa65-d98b-4612-8101-c5adba40e99f-dc1925f513e0.webp"}],["https://cdn.store-assets.com/s/377840/i/17913104.jpg",{"id":"32630985-8db2-4f37-b0f2-161e817fce37","barcode":"","pack":"295ml","file":"32630985-8db2-4f37-b0f2-161e817fce37-0bd83e393717.webp"}],["https://cdn.store-assets.com/s/377840/i/17327821.jpg",{"id":"9423f5c3-5dec-4bfa-a025-14807da82c76","barcode":"4800049720107","pack":"350mL","file":"9423f5c3-5dec-4bfa-a025-14807da82c76-dc84366b9cb8.webp"}],["https://cdn.store-assets.com/s/377840/i/17376751.jpg",{"id":"b7831b5c-01f5-4050-a1cb-ddfb4340b6ee","barcode":"4800049720121","pack":"1 L","file":"b7831b5c-01f5-4050-a1cb-ddfb4340b6ee-b18eaed534de.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/749854646.png",{"id":"31ff8328-3482-49e4-9748-bf46da75ae42","barcode":"4800361339186","pack":"20g","file":"31ff8328-3482-49e4-9748-bf46da75ae42-aee61470cd07.webp"}],["https://images.openfoodfacts.org/images/products/480/036/143/0616/front_en.6.400.jpg",{"id":"5903ab54-dc5e-4b2c-81cc-39b9d087be7c","barcode":"4800361430616","pack":"40g","file":"5903ab54-dc5e-4b2c-81cc-39b9d087be7c-f7f76e9b05ed.webp"}],["https://images.openfoodfacts.org/images/products/480/036/133/9568/front_en.57.400.jpg",{"id":"1ac8b2b9-88de-47f3-9d8a-1831473fceaa","barcode":"4800361339568","pack":"1.9g","file":"1ac8b2b9-88de-47f3-9d8a-1831473fceaa-31d0c8655dc5.webp"}],["https://images.openfoodfacts.org/images/products/480/036/141/3992/front_en.22.400.jpg",{"id":"7af26b05-6c5e-47aa-b048-7023e7b281ad","barcode":"4800361413992","pack":"40g","file":"7af26b05-6c5e-47aa-b048-7023e7b281ad-33e76f36f03b.webp"}],["https://down-ph.img.susercontent.com/file/sg-11134275-81zuo-mn6dszz4cidf3c",{"id":"d387b0c8-98a4-4150-b6ea-a41863128109","barcode":"4800361379557","pack":"20g","file":"d387b0c8-98a4-4150-b6ea-a41863128109-bacb1ce3ce29.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/nestle-cream.jpg",{"id":"f0a246a0-df2f-4066-9f1e-76d6649a045f","barcode":"4800361061322","pack":"250mL","file":"f0a246a0-df2f-4066-9f1e-76d6649a045f-717c2b3cefdb.webp"}],["https://www.milo.com.ph/sites/default/files/2025-05/Powder_Sachet%2024g_Front_3.png",{"id":"83e32152-f50f-4ff6-af85-87f707b37e81","barcode":"4800361413480","pack":"24g","file":"83e32152-f50f-4ff6-af85-87f707b37e81-fb96417cabe8.webp"}],["https://cdn.store-assets.com/s/377840/i/49949143.jpeg",{"id":"62e30872-c087-4908-bb23-8e8be40b47de","barcode":"4800361421959","pack":"150g","file":"62e30872-c087-4908-bb23-8e8be40b47de-b4d0144498c2.webp"}],["https://cdn.store-assets.com/s/377840/i/17079411.jpeg",{"id":"ffee4ef4-215b-4714-b8c0-b3917a51a306","barcode":"","pack":"38g","file":"ffee4ef4-215b-4714-b8c0-b3917a51a306-4320fe1a4b75.webp"}],["https://images.openfoodfacts.org/images/products/480/001/664/4801/front_en.56.400.jpg",{"id":"454e3289-a214-42b5-bb1f-93aeeba17fa1","barcode":"4800016644801","pack":"45 g","file":"454e3289-a214-42b5-bb1f-93aeeba17fa1-99cb162efd2b.webp"}],["https://cdn.store-assets.com/s/377840/i/17108362.jpeg",{"id":"ea51aa77-aee7-4262-9083-a2117cb42dbb","barcode":"8997035600010","pack":"350ml","file":"ea51aa77-aee7-4262-9083-a2117cb42dbb-fe27e663b50b.webp"}],["https://images.openfoodfacts.org/images/products/480/019/410/4951/front_en.9.400.jpg",{"id":"27f01ca9-4c14-4b2c-99f1-28290edeea70","barcode":"4800194104951","pack":"24g","file":"27f01ca9-4c14-4b2c-99f1-28290edeea70-8acc49ed211f.webp"}],["https://cdn.store-assets.com/s/377840/i/16432782.jpeg",{"id":"c5649ab3-de56-4815-abba-7772b04fe10f","barcode":"8886467100093","pack":"134 g","file":"c5649ab3-de56-4815-abba-7772b04fe10f-30e7212c7e8e.webp"}],["https://images.openfoodfacts.org/images/products/480/488/888/9025/front_en.6.400.jpg",{"id":"b401f5c8-20b3-4c9a-8399-a4373fa9b56d","barcode":"4804888889025","pack":"55g","file":"b401f5c8-20b3-4c9a-8399-a4373fa9b56d-cd5b192b6220.webp"}],["https://cdn.store-assets.com/s/377840/i/17913166.jpg",{"id":"f29ec1ed-0701-42b1-9834-6d5e9e2606b0","barcode":"4800017981400","pack":"125g","file":"f29ec1ed-0701-42b1-9834-6d5e9e2606b0-4e251ea6e1b5.webp"}],["https://media.staluciagrocers.com/products/4800017905208-GofVNBMuLyBOYF8dsEfA6VpQrCaNe3.jpg",{"id":"0d30efab-1d39-440e-9924-aea3590a9492","barcode":"4800017905208","pack":"225g","file":"0d30efab-1d39-440e-9924-aea3590a9492-fb0f4c63c1c6.webp"}],["https://cdn.store-assets.com/s/377840/i/17237869.jpeg",{"id":"f7dd3117-add7-48cd-b744-946a27c211cb","barcode":"8850228000267","pack":"150 ml","file":"f7dd3117-add7-48cd-b744-946a27c211cb-31415014a2f6.webp"}],["https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/09/10007812%20%20Safeguardbarwhite60g%20%204902430945554.png",{"id":"e7eea822-e284-482e-8e37-d050c70b93d3","barcode":"4902430945554","pack":"60g","file":"e7eea822-e284-482e-8e37-d050c70b93d3-46d65bf5472e.webp"}],["https://cdn.buldak.com/images/1768192582319-ae-buldak-cheese-pouch-relaunch-0109.png?w=1080&q=80&fit=contain",{"id":"a2034327-037f-42ac-9de0-bd35ba50d3f2","barcode":"8801073113312","pack":"140g","file":"a2034327-037f-42ac-9de0-bd35ba50d3f2-9c91ce424ade.webp"}],["https://assets.unileversolutions.com/v1/124824328.png",{"id":"98f55980-4f43-4261-a2b5-f0ab580825ca","barcode":"4800086040879","pack":"750ml","file":"98f55980-4f43-4261-a2b5-f0ab580825ca-fbe49a0b19b6.webp"}],["https://media.staluciagrocers.com/products/4800344001420-K8RvavnQVuYMV57M38LfNWNXUnEXdv.jpg",{"id":"66e89bb7-6e7a-4944-85be-3ec80e48249c","barcode":"4800344001420","pack":"385ml","file":"66e89bb7-6e7a-4944-85be-3ec80e48249c-a8dfc93d1158.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/12-2.png",{"id":"7040d38e-c2f6-47fa-ac3c-ffe254bf641d","barcode":"4800344004414","pack":"350ml","file":"7040d38e-c2f6-47fa-ac3c-ffe254bf641d-73fadf725884.webp"}],["https://media.staluciagrocers.com/products/4801981116270-U8FZ14ixq7V3xLHxV1N7oII7gZA8mh.jpg",{"id":"9a1bd646-42a5-4e3f-a485-11d8b21360d4","barcode":"4801981116270","pack":"1.5l","file":"9a1bd646-42a5-4e3f-a485-11d8b21360d4-03df38bc87c7.webp"}],["https://cdn.store-assets.com/s/377840/i/17268557.jpg",{"id":"32d7ec01-575f-43e7-8d6f-7aced2ead895","barcode":"4801981118601","pack":"290 ml","file":"32d7ec01-575f-43e7-8d6f-7aced2ead895-f64039eb3ca1.webp"}],["https://cdn.store-assets.com/s/377840/i/18949618.jpg",{"id":"1343188b-b957-4709-a2f3-7c758993af50","barcode":"48037433","pack":"100","file":"1343188b-b957-4709-a2f3-7c758993af50-77b523d7f8bf.webp"}],["https://media.staluciagrocers.com/products/4805358201019-E3w3zsoAmtDm5LdZxZF6nk8NY0pMKo.jpg",{"id":"1732bafd-3c3c-47e3-b9f7-387947776b0e","barcode":"4805358201019","pack":"100g","file":"1732bafd-3c3c-47e3-b9f7-387947776b0e-d4c6449847c8.webp"}],["https://cdn.store-assets.com/s/377840/i/17913105.jpg",{"id":"51ceecdb-2611-46fa-b4bd-daa3bed8d37e","barcode":"4803925033551","pack":"290ml","file":"51ceecdb-2611-46fa-b4bd-daa3bed8d37e-027fd2a97707.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/3e180a489ad7aa8b024449e2fcca8a79.jpg",{"id":"b1451eb9-16bc-4576-819e-2bbbb3c16524","barcode":"7622300559991","pack":"19 g","file":"b1451eb9-16bc-4576-819e-2bbbb3c16524-80e4770cfcd7.webp"}],["https://cdn.store-assets.com/s/377840/i/17376944.jpg",{"id":"a89ecff8-2f33-410a-a69a-4aa9eda6712b","barcode":"8851028003854","pack":"300ml","file":"a89ecff8-2f33-410a-a69a-4aa9eda6712b-e0716405042f.webp"}],["https://cdn.store-assets.com/s/377840/i/17110324.jpeg",{"id":"956cbe3f-bb5f-4a84-b102-226419b89f5a","barcode":"4801981164714","pack":"7 liters","file":"956cbe3f-bb5f-4a84-b102-226419b89f5a-b86199e107d0.webp"}],["https://store.iloilosupermart.com/wp-content/uploads/2020/05/62.jpg",{"id":"a53dfc5f-4977-49f7-b1c5-5e4a03001deb","barcode":"4800047840029","pack":"500ml","file":"a53dfc5f-4977-49f7-b1c5-5e4a03001deb-78e52a2b5581.webp"}]]);
const unavailableRepairedAssetsV558=new Set();
// V566: exact original identity snapshots; old locks remain stored, but a
// defective legacy source cannot override the corrected display.
// Display-only repair: never mutate a DB lock, price or barcode.
const legacyRepairScopeV566=new Map([["ccc797f2-982e-4ac4-9f06-4cf6319ef28c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgk23ey3122c7ebSPToWm06FYuDXxUhhlcQ9RRyI3B_g&s=10","barcode":"8885013131123","pack":"70ml"}],["84209ebc-eba0-4386-bcfe-e2a22fdcb916",{"source":"https://cdn.store-assets.com/s/377840/i/41010638.jpg","barcode":"4801958846001","pack":"8g"}],["5d2cdb4e-0a37-4b16-ac44-9ce34e44337b",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqqe5GlTCIs_yRXii2PxMWCazF2a474Qvhbnj8OkqcxA&s=10","barcode":"748485400716","pack":"410ML"}],["dac90abd-59eb-4cdf-8e36-9c169fcebebe",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2sMtXaGvdetgPTswg_ZuX5KyIYh7vZD7fZq6M-O_h9w&s=10","barcode":"748485400860","pack":"360ML"}],["7d5f2469-0cc7-4b29-85fb-38a0eb940eaf",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaIZ-Qq1CH7dZJGCBImAzxORcaC3FiQeQA6P4o-gUmoQ&s=10","barcode":"8885013132984","pack":"40ml"}],["69394451-88c7-4833-a7a6-def248a3be2b",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNtMwd3OXqTtwhaKjyEk8Sofkbhzqu6jA0wczt5z-1EQ&s=10","barcode":"4902430583183","pack":"64g"}],["7d56cb11-bcaa-4cdc-9fb0-fd1b1baed3dc",{"source":"https://images.openfoodfacts.org/images/products/480/036/141/0816/front_en.98.400.jpg","barcode":"4800361410816","pack":"33g"}],["56a1cbbe-49d0-47c3-89aa-3f86e3b9be8f",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6pdw7L6mXRXuzAQopLuVf2dWOB9zAat6XDVVONgeRvQ&s","barcode":"4800361429757","pack":"1 tie"}],["ff913044-c977-4fd3-8c68-adb32add69c1",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQj3HYJAAqRJZ4pKlC0wXZYqQ97yZ9G-w2mCsxRfiTH1Q&s=10","barcode":"4808647210099","pack":"50g"}],["ccc9ac0c-f0cc-4985-bb9a-eb5d1e6b540a",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWz_yVR8xMdDs-L_qp9L1r_Wd5bUnCVoCNGt-yeS9bzw&s=10","barcode":"8936187130020","pack":"20s"}],["33c9e86c-a288-4d90-9d5c-049e106f1c89",{"source":"https://images.openfoodfacts.org/images/products/480/001/664/1008/front_en.12.400.jpg","barcode":"4800016641008","pack":"1"}],["5371d516-f1ce-4860-91b0-636e542ab135",{"source":"https://images.openfoodfacts.org/images/products/480/021/612/2215/front_en.45.400.jpg","barcode":"4800216122215","pack":"22g"}],["ed892ba1-c18d-4564-91f8-a5ece69bb71c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCbAZz3jsv4ijwxLje-YKf758L4Vq__niyBwhCZCBAnA&s=10","barcode":"","pack":"290ml"}],["1c9ca4a5-bb1c-4d63-b0b5-38c034a11271",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGDa5rU8d3ocMQI93aPHalkZT71ewYy_nySFGc2v9exg&s=10","barcode":"5449000000996","pack":"330 ml"}],["1136c237-7872-4f73-86dd-b1cd033c13cd",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKZ9dQcmFjRZMmxCy97ffr_jmt9zg3C74N4E5Mdc3NLg&s=10","barcode":"5449000133328","pack":"1.5 L"}],["cd7224a2-0484-4276-aa30-e66237a22c48",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJbV3wJIPE12JB04ATGEin4cXVepZwCiYxgniNy8ei1Q&s=10","barcode":"4800361424943","pack":"24 sachets"}],["d9470193-328d-4073-80e3-359bab69b2e1",{"source":"https://down-ph.img.susercontent.com/file/sg-11134201-8259c-mqn9lwyus8i5f0","barcode":"48025515","pack":"5 g"}],["18e35169-0663-42a3-835d-a305db065069",{"source":"https://www.rosepharmacy.com/ph1/wp-content/uploads/2020/01/36802-800x931.jpg","barcode":"","pack":"24"}],["3afbfd93-01ec-425b-a9c4-be59a8ef8658",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfRI5dxtZ79RWIe9uGHxQOct-uPEFT0Yv7EcaCdkA94A&s=10","barcode":"8711327681125","pack":"110ml"}],["ca6a8187-ecb8-4138-ab9c-237697aa5071",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9BB7y47MzYQ56MrP7w3mbRIRda6nnGKW6S4i4rHc_Re4HvN-GNdzf25M&s=10","barcode":"4809011955127","pack":"200g"}],["fdd0498e-d1ee-4ac3-b833-6181cdb1e217",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzr4tY2jUajPA6EUq9sFypQjjBslJbZs7eRjzBamWlUA&s=10","barcode":"4801668603659","pack":"30g"}],["5fdc32c6-89b3-4a28-8848-93264d40543a",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTa4ASdsAjl46T5VRRQZHmirj6_fAz9qNgJxKTMz-56Aw&s=10","barcode":"4800024012326","pack":"227 g"}],["b0862483-dd30-43fe-99ef-eed14b12578c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSVu2RwDRVtygVjJ9jxM2DP0iqbCDKGwpU9JDevXWmqg&s=10","barcode":"4800092553011","pack":"42g"}],["5c62a9a8-1ea8-4e41-9e9c-8545aa7a8094",{"source":null,"barcode":"4806522840478","pack":"250grqms"}],["3bdb888b-5607-40b0-b49e-1a684dc3bcc3",{"source":"https://images.openfoodfacts.org/images/products/480/001/655/6807/front_en.12.400.jpg","barcode":"4800016556807","pack":"130 g"}],["188462f7-6554-484d-bf30-aab6d8888199",{"source":null,"barcode":"793573248169","pack":"20s"}],["1e8a7920-984e-4411-a229-9e23d283c454",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeUeojnExjx8222uDnKXBGJGC9QyKYaI8EUoQQiCZnHg&s","barcode":"4807770500008","pack":"225mL"}],["d54da44f-630d-4c0a-b008-a0d7fb9f8b01",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkZYT2S8BpRTfqdKSBHuq5DTPyDsX23lIk7fBAcd-0eA&s=10","barcode":"4800016022258","pack":"50g"}],["dad6d747-75ac-4e33-80ee-d9d6a8af5c10",{"source":"https://images.openfoodfacts.org/images/products/480/001/602/2265/front_en.36.400.jpg","barcode":"4800016022265","pack":"50g"}],["34ffddec-1829-4dcf-856e-a31b08115271",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA2WPu76cjIshDxDbXki52WQxZpRI7Z8hqGELYBozjRw&s=10","barcode":"4800016022180","pack":"50g"}],["53975f76-83aa-47cf-9aaa-6d416a0c2c9a",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTc62JE09OEl8XY1wQPza1VUEtc-AOSh2nuyemY4YTUQ&s=10","barcode":"0750515021228","pack":"25 g"}],["b322b564-fedc-4250-8b3e-a7facf4c6383",{"source":"https://media.staluciagrocers.com/products/4806527714163-E7uKzLkpuXjqq7I8JT0z6JpJ2ZlEUg.jpg","barcode":"4806527714163","pack":"237mL"}],["56ecd89b-c25b-4f12-a5bd-4b1937195b58",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSL9BThl7co_rVchdyE2ux1xP56rmLzn0euWl03QQX_Ng&s=10","barcode":"8998666004130","pack":"2g"}],["46caaef6-0ba9-4992-a227-b4fa4929c608",{"source":"https://images.openfoodfacts.org/images/products/899/866/600/1702/front_en.30.400.jpg","barcode":"8998666001702","pack":"40 g"}],["6b40c9b5-7db4-4324-91a2-0bce18f975de",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2h_D0997K0HL5FdC8TGe__EO3juJ6rpZeh-E_Q5gzEg&s=10","barcode":"8998666001719","pack":"20 g"}],["37bfc101-08f1-47df-ba67-2ed7d5ddf886",{"source":"https://images.openfoodfacts.org/images/products/899/866/600/1726/front_en.69.400.jpg","barcode":"8998666001726","pack":"52g"}],["2286796f-aae6-494e-9013-46b6c1c0bc60",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnGKPptQcdAr74VVPTf3JtZ_exiYAxVp0hjYvRQpOz3Q&s=10","barcode":"4808680021355","pack":"80ml"}],["271cdc2b-b96c-4d09-ae72-eb7bc11f952b",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-3scBrYc7-x5TCypZV55dzpFRtOcG11MRwNtDMkKttw&s=10","barcode":"4800888602299","pack":"220ml"}],["e482d9fa-38e7-4c1f-b7ba-4c37d722a00c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5aSluuKZyjTzhs-VFQTGzZggXVrAVBon2Jz4HDbqOGg&s=10","barcode":"4808680020754","pack":"80ML"}],["240b8712-dd4a-4d3d-b0d9-d31e39ca2e99",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_zmZLA94NVLiBqsnR9fe75NccRPCd6i-ZXcJZHKy3Og&s=10","barcode":"4808680022017","pack":"80ml"}],["606d2e22-2d08-4d45-bb9b-50d6c1e0d366",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRTghGHpEfobkPqNfTBVyT7cVEdbPGB71WyU__XNLZUQ&s=10","barcode":"4806506319549","pack":"15pcs"}],["7069515e-c53f-4388-a27f-2b4f01ba5d9b",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFS4xrZiGJD41O8zSyf0bioMBri3G40cYyd2_8gcxqDA&s=10","barcode":"4806506319563","pack":"15pcs"}],["a857cdb9-9a07-4ca9-adef-e8666ced16d8",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9ODhnePn78iA0bwvvYFXcsQz8DBxFsEmSBa01mGHEQg&s=10","barcode":"","pack":"100ml"}],["93bbc158-2aab-4e29-8f29-081f39e41b8f",{"source":"https://images.openfoodfacts.org/images/products/480/777/027/2097/front_en.22.400.jpg","barcode":"4807770272097","pack":"50g"}],["db93a272-5ce8-4f69-9835-85b847d60878",{"source":"https://images.openfoodfacts.org/images/products/480/777/027/0024/front_en.84.400.jpg","barcode":"4807770270024","pack":"55 g"}],["db09e717-27f6-4e8f-817e-a3a0ddb90b8b",{"source":"https://images.openfoodfacts.org/images/products/480/777/027/4473/front_en.29.400.jpg","barcode":"4807770274473","pack":"120 g"}],["ece1914b-5866-40b1-a466-5f10d3007d79",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcStXy1PRX9P0SdeJYAPbFdzhV_z5AdpNvjknkSIMAcGZg&s=10","barcode":"4807770270116","pack":"50g"}],["9aa4321d-f28b-4168-8d90-f703632a94cf",{"source":"https://images.openfoodfacts.org/images/products/000/004/802/5522/front_en.56.400.jpg","barcode":"48025522","pack":"8g"}],["9d07034e-6c8c-4af4-bec6-439d325adf86",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrW1v758BwiaPbVD23T41e3DR3VHy4RSsp1RjTTJjeuQ&s=10","barcode":"4806510850199","pack":"390g"}],["7e7c33d4-846a-4f7f-8a14-02109274fd58",{"source":"https://ever.ph/cdn/shop/files/100000074767-Mega-Sardines-in-Tomato-Sauce-5x155g-SAVE-210317.jpg?v=1616743581","barcode":"4806504719617","pack":"Bundle 5pcs"}],["a4fc3079-40e5-42b8-9af3-b1e3ea92e28c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3eLREkBdGdYoIQSpbY2y1tJc3lkoe30qQbnaYM1Qi1w&s=10","barcode":"8998866200301","pack":"90g"}],["f18145e1-b6b2-4136-835e-5e627e95a7ec",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvMBrKK6Gf6uCVeIO8IpMRbncGbCOug9_MWDztILSNmw&s=10","barcode":"8998866606202","pack":"90g x 5"}],["63e00fc9-b9cf-42f7-9e66-ff8f0924831d",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb2Uzmz3kb68GINDHAqDk8olzEuJ7IRK3OzoXbayhMKQ&s=10","barcode":"8997218460158","pack":"20s"}],["90c4c044-b7af-4be2-9d2e-5fd7a8048a19",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNmC_GffaGIjbnivIRc09zUUwnPLIO6DnViM0ykINsAg&s=10","barcode":"4803925130328","pack":"290ml"}],["604a9b0f-de7b-4506-851a-b5f01622f694",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLHqC64UzAx7EZPVR-qjdu1S9WPa2kmw0KsC69wpGaFA&s=10","barcode":"4807770273247","pack":"4 g"}],["a527f2fb-7518-4a91-b3ca-2fdf1120c134",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSe995lKeN_pZu9UVRuVJGp8v2Ljj4AuZsvkhj0aJ97oA&s=10","barcode":"4800049720244","pack":"10L"}],["fde99841-4ac3-4296-afb2-5923f23f8f05",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQC8tG0x1P0mTugDwmZKkQcAqFThUIuB42ukf-d1WpQ1A&s=10","barcode":"4809011573031","pack":"260g"}],["0dc94676-a523-4900-9c5f-7863824f4327",{"source":"https://cdn.store-assets.com/s/377840/i/56660551.jpeg","barcode":"4800361393683","pack":"80g"}],["ee3c0f0c-710b-48f6-b4ca-bfd2b44cc8a9",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcjTLb2zZzkVGmD81Ua6pY4xdB3sxE2Ya9U6UZYnhSDA&s=10","barcode":"4800361388252","pack":"91.2g"}],["c52df30e-b00f-4239-bf98-77962a5aea67",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFJYCDQPCZO9nkeypoCcQUQr_uK64FnmGI8EoQPNFVNg&s=10","barcode":"4800361416726","pack":"25g"}],["908e9240-56cc-4964-b28c-0f517b674322",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuRrCknYN6q4p1yRaZV-PTGLTQpngxZlcbYjY-QShnTw&s=10","barcode":"4800361415347","pack":"220 g"}],["f0a246a0-df2f-4066-9f1e-76d6649a045f",{"source":"https://store.iloilosupermart.com/wp-content/uploads/2020/05/nestle-cream.jpg","barcode":"4800361061322","pack":"250mL"}],["a870775e-7b9c-485d-a936-a924eb403d87",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaANJW1xR3aiNJy2rTx2hdzCM9o2KMef8aMvNQYy3MRw&s=10","barcode":"9556001132499","pack":"120 g"}],["5fad954a-d3a0-4d4f-b855-c4ef3019871a",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVrIZt5jgbUpOFsMfbMhw0j7j0h2MZOyIfWKxCWnIjRw&s=10","barcode":"4800016663802","pack":"40 g"}],["94dc2d4b-1434-4eca-b707-4a1316b817fb",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7Lot5D46CMkvRFkBZXjrKOARtGvuaVmHlTbwOKNBMuA&s=10","barcode":"4902430178259","pack":"110g"}],["454e3289-a214-42b5-bb1f-93aeeba17fa1",{"source":"https://images.openfoodfacts.org/images/products/480/001/664/4801/front_en.56.400.jpg","barcode":"4800016644801","pack":"45 g"}],["821e3b47-8533-4d88-9c8c-a0e51924791e",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRs0SRqNMdYhNB1qX45ybc2uO5DF_2ZRTO_0bSt_rs91A&s=10","barcode":"736832870312","pack":"20s"}],["78f7908a-720f-4158-a512-4fa084413320",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqU0yhIgQ44wFQYJwhnK6uqykUJFL6-MyIoCXoqzVSzQ&s=10","barcode":"4800016111051","pack":""}],["b401f5c8-20b3-4c9a-8399-a4373fa9b56d",{"source":"https://images.openfoodfacts.org/images/products/480/488/888/9025/front_en.6.400.jpg","barcode":"4804888889025","pack":"55g"}],["0417f69d-60e8-4fb9-a678-abff3a965b74",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd37luVQ3DgFh91DDvt06JFrCAv5jh94tHauoMTHQ--g&s","barcode":"4800017917003","pack":"6pcs"}],["46c5f156-7e97-47b2-a6e6-8fac3f7bafa7",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4jq7EXuYdLlLZeRHC_6H6Ux8YcurS6BjUOJ3ZaoK3Jg&s=10","barcode":"4800092111822","pack":"330 g"}],["b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1UcuRvZuzlQdUOfA37NZPDj7eIXYE6SzmFTCgds0OZw&s","barcode":"4800473001124","pack":"1.8 liters"}],["d229bdc8-cb61-43c9-8827-f297c5b2ac96",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjNsqTKuOx0GBoNXjp7Tzo7FlkZ7gNYqchH7ISZtXc8Q&s=10","barcode":"4800473001117","pack":"3.5 L"}],["f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeJTnBaOQ0XOcidfJXH51fEdAR9M94YblravTsQ2CeuA&s=10","barcode":"","pack":"180mL"}],["5099711b-f029-4353-bfa1-91e49ebc6994",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSL6gbggw1GMVL4Z8CTbzo1vU3feOa4UmvahUhSNU1agQ&s=10","barcode":"4801981127207","pack":"190ml"}],["420d94c0-e9cb-49ad-85b3-ecb2d0da9d91",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRU6BWtNeUE0DcsIxlPtoJkHzJsIykcnLT4pI8lfEqZmg&s=10","barcode":"4801981118571","pack":"290ml"}],["a35e98b1-3f05-4e42-aca6-2a8fde94c5ec",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjfrUq7SzjjtCfHVtEIUWxR_jfAKpbZccbwkKw8I9nSg&s=10","barcode":"78403178","pack":"20s"}],["87fc72d5-8b8f-4f18-88aa-5d072d9780ab",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRG_UbI-9V2i9SQC7u3TnqlAT-jp3VF2M8vLj6eX5anaw&s=10","barcode":"4806513740282","pack":"7 g"}],["5c148bd6-854f-4588-ba95-086dfd145c7c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQA-NeDNJv5gwa5jearbOVLLFyh0JxpUdgyZt3hAUFpeQ&s=10","barcode":"4806513740855","pack":"140g"}],["8a6fa6ba-675e-4444-9442-6a1289ffb62a",{"source":"https://assets.unileversolutions.com/v1/131338783.png","barcode":"","pack":"1L"}],["16ea123f-94ed-4433-b4b4-f13fd7795353",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6utvHJQY-IU2N8rMhfSK_aAO1coCFY010VqjfhGk2sw&s=10","barcode":"4800086050748","pack":"1.25l"}],["546dbcfd-e01a-4903-9403-af9d62dc1b71",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYHKzPkfYKVoKvahSIvfTiTblQI14CNMdUdKemFb7Yxw&s=10","barcode":"4800086044372","pack":"400ml"}],["fd91f849-66e5-4c7f-9e8b-c5d0be69e633",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6e7EKVFSUdyR3SqyIzX1Mqnx7U1JI_7vRRHcVSgJhXg&s","barcode":"4800344004964","pack":"100mL"}],["bbf335a8-1316-48fe-a6c1-b4fc93074a24",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnD7mSea8LBSt9IHatv0bcJdckc5NNBSYxm3QmKMZmug&s=10","barcode":"4806506318917","pack":"20+1"}],["e0176f6c-c616-42bd-9ae5-037e4c203acb",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5ThRRxavbdiNikAt77aBs9QKI9zitbpaah2kZEk6f5Q&s=10","barcode":"4800045310241","pack":"200g"}],["97dec1ba-3d2b-48b7-a1d3-2f97913311c2",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT87nsIB9YdiA3FLb2yKqhvHMAMHy1dXSE74ndxwM7yXA&s=10","barcode":"4800045310272","pack":"400g"}],["34b6212a-7573-4165-9baa-9fbd428b100e",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQEYf2rRgRTphcwaudaQMd_RrRsvXIOjQsI2ixjrVkJ3Q&s=10","barcode":"4800045310173","pack":"200g"}],["76f1defd-172b-46fa-bfed-d9ad48a31ae4",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQe5xroNbz3s7LDNVOsC-r1qPBa5k6ha8JG1KFzTtG2uQ&s=10","barcode":"8885013132267","pack":"100ml"}],["7291e505-2c91-46ed-99d6-5471237c6e0c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaHvcGhzqHIU4doIQpZOnOZDbT2P6RjX80-bDeu6qsgA&s=10","barcode":"","pack":"180mL"}],["4705ef35-4b8a-4ebc-9712-0186adf79006",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFM57_IFOUCMaJgJZCty-ekudChkUAuwHMoyBkKH4CLw&s=10","barcode":"4801981127191","pack":"195ml"}],["690b7d17-5b79-4fb8-8440-2bb009af1d17",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcE62bqvnJz-XBQO1Qelzyc41IfPMkBEFVcRGxJzI1TQ&s=10","barcode":"4806518440101","pack":"500g"}],["370fb33c-cebb-424a-8453-220df11e570d",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTl84dUvlLgmcY8v49YB2Rw9UJFGPSYNUIKA_dkWhnccw&s=10","barcode":"4800344001963","pack":"100ml"}],["95fab13a-b309-41ec-a159-b3027ee2da2a",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxAtC4QmSrQXJDvA_q37gTgVgmiT9AI_OtuQyR_J3DHw&s=10","barcode":"4800344004940","pack":"200ml"}],["a549ffbf-d586-42e9-895d-1ec26006b266",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVvGdj482Bq_vSNjbJS0UVlJf3LYQHBfmi33BqcF2bhg&s=10","barcode":"4800888136688","pack":"360g"}],["3ba7042b-760c-42fc-a79d-9ac6123b5f52",{"source":"https://down-vn.img.susercontent.com/file/vn-11134207-820l4-mhgj42bvwrurdf","barcode":"8885013132458","pack":""}],["dda97531-4d72-41b8-9750-636a19e5f2c9",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPYpzf_kV6losHwI4lDGe2ooNuvmPLYUmhEJ0BM39oZw&s=10","barcode":"8885013132304","pack":"110ml"}],["e06836ae-d7c5-421b-8512-717e92d454db",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1slZHskYtQY3D0PbC6RqOaojLE3mClVrb2rV0IbBGMA&s=10","barcode":"8851028002505","pack":"1.02 - 1.79"}],["40398a9b-39e1-4070-b88e-84442bc4e157",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbZ2dvXKf6RnoNRKdIhjB-WxHPXP0AlVNg6i0ym7f4TA&s","barcode":"8851028140047","pack":"300 ml"}],["956cbe3f-bb5f-4a84-b102-226419b89f5a",{"source":"https://cdn.store-assets.com/s/377840/i/17110324.jpeg","barcode":"4801981164714","pack":"7 liters"}],["d947916a-1715-413a-b31f-b1df0382ddfe",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQV5RxIfa4c5CyQbvFNsBIRK8VkwOoNV1tloLq-bFHvjw&s=10","barcode":"0054028367911","pack":"5 x 80 ml"}],["56130c18-1d4d-4428-89f3-9bc3fb78306b",{"source":"https://png.pngtree.com/png-clipart/20250216/original/pngtree-cartoon-rice-sack-with-wooden-scoop-and-spilled-png-image_20455308.png","barcode":"4806527670001","pack":"5Kg"}],["e66dad2e-ddfa-44dc-bff4-2c697d2f9fd8",{"source":"https://png.pngtree.com/png-clipart/20250216/original/pngtree-cartoon-rice-sack-with-wooden-scoop-and-spilled-png-image_20455308.png","barcode":"4806527670018","pack":"10kg"}],["a68a3f3f-6372-4751-91d7-feb715f2926e",{"source":"https://png.pngtree.com/png-clipart/20250216/original/pngtree-cartoon-rice-sack-with-wooden-scoop-and-spilled-png-image_20455308.png","barcode":"4806527670025","pack":"25kg"}],["dfa8e464-6588-461d-93d9-dd8993e24fec",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUci7YFAgLbdvs5P5LC-Qi_xMexjcR7VkddoBBcYpECw&s=10","barcode":"4800047840043","pack":"100ml"}]]);
const publishedRepairsV566=new Map([["606d2e22-2d08-4d45-bb9b-50d6c1e0d366",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRTghGHpEfobkPqNfTBVyT7cVEdbPGB71WyU__XNLZUQ&s=10","barcode":"4806506319549","pack":"15pcs","file":"606d2e22-2d08-4d45-bb9b-50d6c1e0d366-80bc4ae6d971.webp"}],["a857cdb9-9a07-4ca9-adef-e8666ced16d8",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9ODhnePn78iA0bwvvYFXcsQz8DBxFsEmSBa01mGHEQg&s=10","barcode":"","pack":"100ml","file":"a857cdb9-9a07-4ca9-adef-e8666ced16d8-ee9c0f78c394.webp"}],["9d07034e-6c8c-4af4-bec6-439d325adf86",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrW1v758BwiaPbVD23T41e3DR3VHy4RSsp1RjTTJjeuQ&s=10","barcode":"4806510850199","pack":"390g","file":"9d07034e-6c8c-4af4-bec6-439d325adf86-f1ccb6e600b3.webp"}],["604a9b0f-de7b-4506-851a-b5f01622f694",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLHqC64UzAx7EZPVR-qjdu1S9WPa2kmw0KsC69wpGaFA&s=10","barcode":"4807770273247","pack":"4 g","file":"604a9b0f-de7b-4506-851a-b5f01622f694-bf25b365b250.webp"}],["f0a246a0-df2f-4066-9f1e-76d6649a045f",{"source":"https://store.iloilosupermart.com/wp-content/uploads/2020/05/nestle-cream.jpg","barcode":"4800361061322","pack":"250mL","file":"f0a246a0-df2f-4066-9f1e-76d6649a045f-c3751ceb51cc.webp"}],["94dc2d4b-1434-4eca-b707-4a1316b817fb",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7Lot5D46CMkvRFkBZXjrKOARtGvuaVmHlTbwOKNBMuA&s=10","barcode":"4902430178259","pack":"110g","file":"94dc2d4b-1434-4eca-b707-4a1316b817fb-387cd0b2ab47.webp"}],["b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1UcuRvZuzlQdUOfA37NZPDj7eIXYE6SzmFTCgds0OZw&s","barcode":"4800473001124","pack":"1.8 liters","file":"b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd-7e4201470b7d.webp"}],["7291e505-2c91-46ed-99d6-5471237c6e0c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaHvcGhzqHIU4doIQpZOnOZDbT2P6RjX80-bDeu6qsgA&s=10","barcode":"","pack":"180mL","file":"7291e505-2c91-46ed-99d6-5471237c6e0c-4c84ccc6a01b.webp"}],["370fb33c-cebb-424a-8453-220df11e570d",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTl84dUvlLgmcY8v49YB2Rw9UJFGPSYNUIKA_dkWhnccw&s=10","barcode":"4800344001963","pack":"100ml","file":"370fb33c-cebb-424a-8453-220df11e570d-02365cf5f7ff.webp"}],["dda97531-4d72-41b8-9750-636a19e5f2c9",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPYpzf_kV6losHwI4lDGe2ooNuvmPLYUmhEJ0BM39oZw&s=10","barcode":"8885013132304","pack":"110ml","file":"dda97531-4d72-41b8-9750-636a19e5f2c9-04b53bdc51f2.webp"}],["b0862483-dd30-43fe-99ef-eed14b12578c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSVu2RwDRVtygVjJ9jxM2DP0iqbCDKGwpU9JDevXWmqg&s=10","barcode":"4800092553011","pack":"42g","file":"b0862483-dd30-43fe-99ef-eed14b12578c-ab35eb39ee74.webp"}],["34ffddec-1829-4dcf-856e-a31b08115271",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA2WPu76cjIshDxDbXki52WQxZpRI7Z8hqGELYBozjRw&s=10","barcode":"4800016022180","pack":"50g","file":"34ffddec-1829-4dcf-856e-a31b08115271-f0b6fd105d8a.webp"}],["a527f2fb-7518-4a91-b3ca-2fdf1120c134",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSe995lKeN_pZu9UVRuVJGp8v2Ljj4AuZsvkhj0aJ97oA&s=10","barcode":"4800049720244","pack":"10L","file":"a527f2fb-7518-4a91-b3ca-2fdf1120c134-d3fa0ce1b2e6.webp"}],["a870775e-7b9c-485d-a936-a924eb403d87",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaANJW1xR3aiNJy2rTx2hdzCM9o2KMef8aMvNQYy3MRw&s=10","barcode":"9556001132499","pack":"120 g","file":"a870775e-7b9c-485d-a936-a924eb403d87-daff754526ef.webp"}],["46c5f156-7e97-47b2-a6e6-8fac3f7bafa7",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4jq7EXuYdLlLZeRHC_6H6Ux8YcurS6BjUOJ3ZaoK3Jg&s=10","barcode":"4800092111822","pack":"330 g","file":"46c5f156-7e97-47b2-a6e6-8fac3f7bafa7-de23b39b61ae.webp"}],["546dbcfd-e01a-4903-9403-af9d62dc1b71",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYHKzPkfYKVoKvahSIvfTiTblQI14CNMdUdKemFb7Yxw&s=10","barcode":"4800086044372","pack":"400ml","file":"546dbcfd-e01a-4903-9403-af9d62dc1b71-3a8e4b750eb8.webp"}],["e0176f6c-c616-42bd-9ae5-037e4c203acb",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5ThRRxavbdiNikAt77aBs9QKI9zitbpaah2kZEk6f5Q&s=10","barcode":"4800045310241","pack":"200g","file":"e0176f6c-c616-42bd-9ae5-037e4c203acb-079d57a5dee9.webp"}],["97dec1ba-3d2b-48b7-a1d3-2f97913311c2",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT87nsIB9YdiA3FLb2yKqhvHMAMHy1dXSE74ndxwM7yXA&s=10","barcode":"4800045310272","pack":"400g","file":"97dec1ba-3d2b-48b7-a1d3-2f97913311c2-e78e2ccbcfd4.webp"}],["34b6212a-7573-4165-9baa-9fbd428b100e",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQEYf2rRgRTphcwaudaQMd_RrRsvXIOjQsI2ixjrVkJ3Q&s=10","barcode":"4800045310173","pack":"200g","file":"34b6212a-7573-4165-9baa-9fbd428b100e-7743069e9a4e.webp"}],["46caaef6-0ba9-4992-a227-b4fa4929c608",{"source":"https://images.openfoodfacts.org/images/products/899/866/600/1702/front_en.30.400.jpg","barcode":"8998666001702","pack":"40 g","file":"46caaef6-0ba9-4992-a227-b4fa4929c608-66fc3acc1f9c.webp"}],["db93a272-5ce8-4f69-9835-85b847d60878",{"source":"https://images.openfoodfacts.org/images/products/480/777/027/0024/front_en.84.400.jpg","barcode":"4807770270024","pack":"55 g","file":"db93a272-5ce8-4f69-9835-85b847d60878-0cec9d774942.webp"}],["db09e717-27f6-4e8f-817e-a3a0ddb90b8b",{"source":"https://images.openfoodfacts.org/images/products/480/777/027/4473/front_en.29.400.jpg","barcode":"4807770274473","pack":"120 g","file":"db09e717-27f6-4e8f-817e-a3a0ddb90b8b-5eb05aadbda5.webp"}],["d54da44f-630d-4c0a-b008-a0d7fb9f8b01",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkZYT2S8BpRTfqdKSBHuq5DTPyDsX23lIk7fBAcd-0eA&s=10","barcode":"4800016022258","pack":"50g","file":"d54da44f-630d-4c0a-b008-a0d7fb9f8b01-53042faf7cd1.webp"}],["e482d9fa-38e7-4c1f-b7ba-4c37d722a00c",{"source":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5aSluuKZyjTzhs-VFQTGzZggXVrAVBon2Jz4HDbqOGg&s=10","barcode":"4808680020754","pack":"80ML","file":"e482d9fa-38e7-4c1f-b7ba-4c37d722a00c-e5799fd9879b.webp"}]]);
const unavailablePublishedV566=new Set();
function legacyRepairMatch(p){const r=legacyRepairScopeV566.get(p?.id);return Boolean(r&&p.image_url===r.source&&String(p.barcode||'')===r.barcode&&String(p.pack_size||'')===r.pack);}
const showBatchReplacementsV568=false; // Owner requested previous photos back; retain candidate assets on disk.
function publishedRepair(p,url){if(!showBatchReplacementsV568)return '';const r=publishedRepairsV566.get(p?.id);if(!r||!legacyRepairMatch(p)||unavailablePublishedV566.has(p.id)||basePhotoUrl(url)!==p.image_url)return '';const v=location.origin+'/catalog-verified-v566/'+r.file;catalogPreviewKinds.set(v,'transparent');return v;}
function catalogProductForSource(url){if(!url)return null;return state.products.find(p=>p.active!==false&&!p.merged_into&&(revisedPhotoUrl(p.image_url,p)===url||selectedApprovedPhoto(p).url===url));}
// Existing photographs are visible during repair, but are not certified by QC.
const failedRestoredPhotosV568=new Map();

// V576: only manually inspected, exact-identity repository assets; no global rollback.
const inspectedCutoutsV576=new Map([["606d2e22-2d08-4d45-bb9b-50d6c1e0d366","lampein.*small"],["94dc2d4b-1434-4eca-b707-4a1316b817fb","perla.*white"],["370fb33c-cebb-424a-8453-220df11e570d","(?:silver swan|ss).*soy sauce"],["e482d9fa-38e7-4c1f-b7ba-4c37d722a00c","lady.s choice.*sandwich spread"],["9d07034e-6c8c-4af4-bec6-439d325adf86","master chef.*condens"],["db93a272-5ce8-4f69-9835-85b847d60878","(?:lucky me|lm).*chicken"],["db09e717-27f6-4e8f-817e-a3a0ddb90b8b","(?:lucky me|lm).*sweet.*spicy"],["34ffddec-1829-4dcf-856e-a31b08115271","great taste.*white crema"],["a870775e-7b9c-485d-a936-a924eb403d87","cerelac.*rice.*soya"],["d54da44f-630d-4c0a-b008-a0d7fb9f8b01","great taste.*choco"]]),inspectedStaticV576=new Map([["1e8a7920-984e-4411-a229-9e23d283c454","goodnom.*gata"]]);
function revisedPhotoUrl(url,p){const raw=basePhotoUrl(url);const rev=markedRevision(p,raw);return rev?raw.split('#')[0]+'#jhb-photo-rev='+rev:originalRevisedPhotoUrl(url,p);}
function markedForUrl(url){const p=catalogProductForSource(url);return markedRepair(p,basePhotoUrl(url));}
// V952: owner-reported lid loss on this exact source/revision. Never serve the suspect alpha asset.
function reportedLidLoss952(p,url){
 return Boolean(p&&p.active!==false&&!p.merged_into&&p.id==='a6bcf91a-8980-4ef4-b3a1-02cd5d019dac'&&p.photo_revision==='b71c283f-ec8c-4866-9207-36912acdeacd'&&p.image_url==='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVs_D31puk-YELqDNIduqJODWrjuhEySMbWWQK1vRY_w&s=10'&&basePhotoUrl(url)===p.image_url);
}
function inspectedCatalogAsset(p,url){
 if(reportedLidLoss952(p,url))return '';
 const marked=markedRepair(p,basePhotoUrl(url));
 if(marked){if(!marked.asset)return '';const visual=location.origin+'/'+(marked.assetDir||'catalog-owner-repair-v580')+'/'+marked.asset;catalogPreviewKinds.set(visual,'transparent');return visual;}
 if(!p||!url||p.photo_revision||p.image_url_locked&&!legacyRepairMatch(p)||basePhotoUrl(url)!==p.image_url)return '';
 const match=(pattern)=>pattern&&new RegExp(pattern,'i').test(p.name||'');
 const r=publishedRepairsV566.get(p.id);
 if(match(inspectedCutoutsV576.get(p.id))&&r&&r.source===p.image_url&&r.barcode===String(p.barcode||'')&&r.pack===String(p.pack_size||'')&&!unavailablePublishedV566.has(p.id)){
  const visual=location.origin+'/catalog-verified-v566/'+r.file;catalogPreviewKinds.set(visual,'transparent');return visual;
 }
 const s=catalogRepairedAssetsV558.get(basePhotoUrl(url));
 if(match(inspectedStaticV576.get(p.id))&&s&&s.id===p.id&&s.barcode===String(p.barcode||'')&&s.pack===String(p.pack_size||'')&&!unavailableRepairedAssetsV558.has(basePhotoUrl(url))){
  const visual=location.origin+'/catalog-repaired-assets/'+s.file;catalogPreviewKinds.set(visual,'transparent');return visual;
 }return '';
}
function cleanPhotoLocked(r){return Boolean(r?.pipeline===566&&r?.status==='ready'&&r?.issue==='ok'&&r?.kind==='transparent'&&(r?.cleanLock===true&&r?.sourceQA==='passed'||r?.repairVersion===575&&r?.sourceQA==='passed'));}

// V602: server-generated previews are tied to the exact approved source and revision.
let backgroundPhotoRows602=new Map(),backgroundPhotoAccount602='',backgroundPhotoBusy602=false;
function backgroundVisual602(p,url){
 if(!p||!url||photoKnownWrong981(p,url)||reportedLidLoss952(p,url)||p.image_url_locked||markedRepair(p,basePhotoUrl(url))?.locked||isImmutableCatalogAsset(url))return '';
 const r=backgroundPhotoRows602.get(p.id);
 if(!r||Number(r.pipeline_version||602)<983&&(p.image_url_locked||markedRepair(p,basePhotoUrl(url))?.asset))return '';
 if(Number(r.pipeline_version||602)>=983&&JSON.stringify(r.identity)!==JSON.stringify([p.name||'',p.pack_size||'',p.barcode||'',p.brand||'']))return '';
 if(!r||r.status!=='ready'||r.source!==basePhotoUrl(url)||r.source!==p.image_url||String(r.revision||'')!==String(p.photo_revision||'')||!r.storage_path)return '';
 if(!/^[a-f0-9-]{36}\/[a-f0-9-]{36}\/processed-[a-f0-9]{64}\.png$/i.test(r.storage_path)||r.storage_path.split('/')[1]!==p.id)return '';
 const visual=db.storage.from('catalog-product-photos').getPublicUrl(r.storage_path).data.publicUrl;catalogPreviewKinds.set(visual,'transparent');return visual;
}
async function refreshBackgroundPhotos602(){
 const uid=state.user?.id,epoch=authRefreshVersion;if(!uid||!state.profile||state.offline||!navigator.onLine||backgroundPhotoBusy602)return;
 backgroundPhotoBusy602=true;
 try{
  const {data,error}=await db.from('catalog_background_repairs_v602').select('product_id,source,revision,status,storage_path,pipeline_version,identity,reason').limit(2000);
  if(error||uid!==state.user?.id||epoch!==authRefreshVersion)return;
  const before=JSON.stringify([...backgroundPhotoRows602]);backgroundPhotoRows602=new Map((data||[]).sort((a,b)=>a.product_id.localeCompare(b.product_id)).map(r=>[r.product_id,r]));backgroundPhotoAccount602=uid;
  if(before!==JSON.stringify([...backgroundPhotoRows602])){persistApprovedCache({coreOnly:true});deferCatalogRender();}
 }catch{}finally{backgroundPhotoBusy602=false}
}
setInterval(()=>{if(!document.hidden)void refreshBackgroundPhotos602()},45000);

/* V981: owner-reported defects: recheck the original, never edit the approved source. */
const photoReview981=new Map(),photoRetry981=new Map();
let photoReviewBusy981=false;
function cokeZeroBarcodeConflict1047(p){
 return Boolean(p?.id==='1136c237-7872-4f73-86dd-b1cd033c13cd'&&p.active===true&&!p.merged_into&&p.barcode==='5449000133328'&&String(p.pack_size||'').replace(/\s/g,'').toLowerCase()==='1.5l');
}
function cokeZeroPhotoHold1047(p,url,manual=false){
 const original='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKZ9dQcmFjRZMmxCy97ffr_jmt9zg3C74N4E5Mdc3NLg&s=10';
 return Boolean(!manual&&cokeZeroBarcodeConflict1047(p)&&p.image_url_locked===false&&!p.photo_revision&&!p.image_backup_path&&p.image_url===original&&url===original);
}
function photoReport981(p){
 const n=String(p?.name||'').trim().toLowerCase();
 if(!p||p.active===false||p.merged_into)return '';
 if(/^royal orange mini in can 180ml$/.test(n))return 'variant';
 if(/^sprite swakto$|^cornetto max peanut & chocolate$|^neneng durian$/.test(n))return 'variant';
 if(/^cheez whiz cheese spread 60g\b|^cobra rise energy drink lemon blast 290ml$|^aice chocolate sundae$|^nutella chocolate$|cerelac.*rice.*soya|great taste twin.*white/.test(n))return 'repair';
 return '';
}
function photoIdentityNote981(p){
 const n=String(p?.name||'').trim().toLowerCase();
 if(cokeZeroBarcodeConflict1047(p))return 'Check package: the recorded barcode is listed for 1 L, not 1.5 L.';
 if(/^royal orange mini in can 180ml$/.test(n)&&photoKnownWrong981(p,p.image_url))return 'Check image: reported photograph shows 330 mL, not 180 mL.';
 if(n==='sprite swakto'&&photoKnownWrong981(p,p.image_url))return 'Check package: reported photograph shows 190 mL, while the recorded size was 195 mL.';
 if(n==='cornetto max peanut & chocolate'&&photoKnownWrong981(p,p.image_url))return 'Check flavor: reported photograph shows Classic Chocolate.';
 if(n==='neneng durian'&&photoKnownWrong981(p,p.image_url))return 'Check package: reported photograph shows 360 g, while the recorded size was 260 g.';
 if(/^cheez whiz cheese spread 60g\b/.test(n))return 'Check selling unit: product name mentions a set of 12; recorded unit is a piece.';
 return '';
}
function photoReviewKey981(p,url){return JSON.stringify([state.user?.id||'',p.id,basePhotoUrl(url),p.photo_revision||'',p.barcode||'',p.pack_size||'']);}
function photoReviewVisual981(p,url){
 const record=photoReview981.get(photoReviewKey981(p,url));
 return record?.visual||'';
}
const photoIdentityHolds983=[["f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1","180ml","ANd9GcTeJTnBaOQ0XOcidfJXH51fEdAR9M94YblravTsQ2CeuA"],["4705ef35-4b8a-4ebc-9712-0186adf79006","195ml","ANd9GcQFM57_IFOUCMaJgJZCty-ekudChkUAuwHMoyBkKH4CLw"],["3afbfd93-01ec-425b-a9c4-be59a8ef8658","110ml","ANd9GcRfRI5dxtZ79RWIe9uGHxQOct-uPEFT0Yv7EcaCdkA94A"],["fde99841-4ac3-4296-afb2-5923f23f8f05","260g","ANd9GcQC8tG0x1P0mTugDwmZKkQcAqFThUIuB42ukf-d1WpQ1A"]];
function photoKnownWrong981(p,url){const raw=basePhotoUrl(url);return cokeZeroPhotoHold1047(p,raw)||photoIdentityHolds983.some(([id,pack,fingerprint])=>p?.id===id&&String(p.pack_size||'').toLowerCase().replace(/\s+/g,'')===pack&&raw===p.image_url&&raw.includes('q=tbn:'+fingerprint));}
function canReviewReportedPhoto981(p,url){
 return Boolean(p&&photoReport981(p)==='repair'&&url&&!p.image_url_locked&&!markedRepair(p,basePhotoUrl(url))?.locked&&!isImmutableCatalogAsset(url)&&!reportedLidLoss952(p,url)&&!photoKnownWrong981(p,url));
}
async function verifyReportedCandidate981(original,candidate,context,current){
 if(!original||!candidate||!current()||await photoBlobAlphaKind(candidate)!=='transparent'||!current())return false;
 if(!(await compareCatalogCutout(original,candidate,context)).ok||!current())return false;
 return !(await inspectCatalogCandidate(candidate,{allowGrouped:context.grouped})).length&&current();
}
async function repairReportedPhoto981(p,url){
 if(!canReviewReportedPhoto981(p,url)||!state.user?.id||photoReviewBusy981)return;
 const key=photoReviewKey981(p,url);if(photoReview981.has(key)||(photoRetry981.get(key)||0)>Date.now())return;
 const uid=state.user.id,epoch=authRefreshVersion;
 const current=()=>{
  const product=productBy(p.id);
  return state.user?.id===uid&&authRefreshVersion===epoch&&canReviewReportedPhoto981(product,url)&&photoReviewKey981(product,url)===key&&basePhotoUrl(selectedApprovedPhoto(product,null).url)===basePhotoUrl(url);
 };
 photoReviewBusy981=true;
 try{
  const cacheKey=photoKey(uid,url+'|reported-source-qa-v981|'+p.id+'|'+String(p.pack_size||''));
  const originalKey=photoKey(uid,url+'|unmodified-source-v575');
  const saved=await photoDB.fallback(cacheKey).catch(()=>null);
  let original=await photoDB.original(originalKey).catch(()=>null);
  if(!current())return;
  if(!original){
   if(!navigator.onLine||state.offline)return;
   const raw=basePhotoUrl(url),parsed=new URL(raw,location.origin);
   const endpoint=cutoutProxyHosts.has(parsed.hostname)?'/api/image-proxy?url='+encodeURIComponent(raw):raw;
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
   try{const response=await fetch(endpoint,{credentials:parsed.origin===location.origin?'same-origin':'omit',signal:controller.signal,cache:'no-store'});if(!response.ok||!/^image\/(png|jpeg|webp|avif)(?:;|$)/i.test(response.headers.get('content-type')||'')||Number(response.headers.get('content-length')||0)>3800000)return;original=await response.blob();}finally{clearTimeout(timer);}
   if(original?.size&&original.size<=3800000&&current())await photoDB.saveOriginal(originalKey,original).catch(()=>{});
  }
  if(!original?.size||original.size>3800000||!current())return;
  // Do not treat an already-cut source as a new verified original.
  if(await photoBlobAlphaKind(original)==='transparent'||!current())return;
  const context=packagingContext(p);
  let clean=await verifyReportedCandidate981(original,saved,context,current)?saved:null;
  if(!clean){
   if(!navigator.onLine||state.offline||!current())return;
   const result=await processUploadedProductPhoto(original,p,current,{manual:false,identity:key,contextOverride:context});
   if(!result.transparent||!(await verifyReportedCandidate981(original,result.blob,context,current)))return;
   clean=result.blob;await photoDB.saveFallback(cacheKey,clean).catch(()=>{});
  }
  if(!current())return;
  const visual=makeCatalogPreview(clean,'transparent');photoReview981.set(key,{visual});
  // Never apply a reported-photo preview to another product sharing the same URL.
  for(const node of document.querySelectorAll('img[data-qc-gate="1"][data-product-id],span.photo-empty[data-qc-gate="1"][data-product-id]')){
   if(node.dataset.productId!==p.id||node.dataset.cutoutSource!==url||strictCatalogVisual(productBy(p.id)||p,url,node.dataset.photoBackup,node.dataset.photoManual==='1')!==visual)continue;
   const img=node.tagName==='IMG'?node:document.createElement('img');
   if(img!==node){Object.assign(img.dataset,node.dataset);img.className=node.className.replace(/\bphoto-empty\b/g,'').trim();img.alt=(node.dataset.productName||'Product')+' photo';}
   img.src=visual;img.classList.add('photo-cutout-applied');img.classList.remove('photo-crop-only');img.dataset.photoAlpha='transparent';
   if(img!==node)node.replaceWith(img);
  }
 }catch{}finally{photoRetry981.set(key,Date.now()+300000);photoReviewBusy981=false;}
}
function scheduleReportedPhotos981(){
 if(photoReviewBusy981||!state.user?.id||!state.profile||document.hidden||state.busy||state.scanning||!['products','catalog','lookup'].includes(state.page))return;
 const visible=[...document.querySelectorAll('img[data-qc-gate="1"][data-product-id]')].map(img=>productBy(img.dataset.productId)).filter(Boolean);
 const products=[...new Map([...visible,...state.products].filter(p=>photoReport981(p)==='repair').map(p=>[p.id,p])).values()];
 for(const p of products){const url=selectedApprovedPhoto(p).url;if(!url)continue;const key=photoReviewKey981(p,url);if(!photoReview981.has(key)&&(photoRetry981.get(key)||0)<=Date.now()){void repairReportedPhoto981(p,url);break;}}
}
setInterval(scheduleReportedPhotos981,5000);

// Replace only the verified 330 mL thumbnail on this unlocked 180 mL record.
function royalMiniReviewedDisplayPath(p,source,manual=false){
 const recorded='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeJTnBaOQ0XOcidfJXH51fEdAR9M94YblravTsQ2CeuA&s=10';
 if(!p||manual||p.active!==true||p.merged_into||p.image_url_locked!==false||p.photo_revision||p.image_backup_path||p.barcode||source!==recorded||p.image_url!==recorded||p.id!=='f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1'||p.pack_size!=='180mL')return '';
 return '/catalog-repaired-assets/f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1-fda4e09bc46f.webp';
}
function strictCatalogVisual(p,url,backup='',manual=false){
 if(!p||!url)return '';
 const failed=failedRestoredPhotosV568.get(p.id+'|'+url)||new Set();
 const pick=(...values)=>values.find(v=>v&&!failed.has(v))||'';
 if(photoKnownWrong981(p,url)){
  const royal=royalMiniReviewedDisplayPath(p,basePhotoUrl(url),manual);
  const reviewed=royal?pick(new URL(royal,location.origin).href):'';
  if(reviewed)catalogPreviewKinds.set(reviewed,'transparent');
  return reviewed;
 }
 const reviewedLocked=lockedPhotoDisplayPath(p,basePhotoUrl(url));
 if(reviewedLocked){const asset=new URL(reviewedLocked,location.origin).href;if(!failed.has(asset)){catalogPreviewKinds.set(asset,'transparent');return asset;}}
 // A reported damaged cutout must never win merely because cloud QA passed.
 if(reportedLidLoss952(p,url))return pick(basePhotoUrl(url),backup,ownerPhotoBackupUrl(p));
 const marked=markedRepair(p,basePhotoUrl(url));
 const curated=pick(inspectedCatalogAsset(p,url));
 if(manual||p.image_url_locked||marked?.locked||isImmutableCatalogAsset(url)){
  return pick(curated,basePhotoUrl(url),backup,ownerPhotoBackupUrl(p));
 }
 const fresh981=pick(photoReviewVisual981(p,url));if(fresh981)return fresh981;
 const reported=photoReport981(p)==='repair'&&basePhotoUrl(url)===basePhotoUrl(p.image_url);
 if(!reported){
  const clean=pick(qcReadyPreview(url));if(clean)return clean;
  if(curated)return curated;
 }
 // Quarantine unattended cloud derivatives: a ready row is not evidence of an intact current photograph.
 // Existing source-compared local derivatives and curated assets above remain eligible.
 if(reported)return pick(basePhotoUrl(url),backup,ownerPhotoBackupUrl(p));
 return pick(curated,basePhotoUrl(url),backup,ownerPhotoBackupUrl(p));
}
function catalogVerifiedForDisplay(p,url,manual=false){
 if(reportedLidLoss952(p,url))return false;
 return Boolean(url&&(manual||p.image_url_locked&&!legacyRepairMatch(p)||qcReadyPreview(url)||publishedRepair(p,url)));
}
function strictCatalogMarkup(p,url,backup,size,manual=false){
 const held=cokeZeroPhotoHold1047(p,url,manual),visual=strictCatalogVisual(p,url,backup,manual);
 const photoStatus=held?'Photo awaiting product verification':'Photo under repair';
 const attrs=' data-qc-gate="1" data-cutout-source="'+html(url||'')+'" data-photo-backup="'+html(backup||'')+'" data-catalog-photo="1" data-product-id="'+html(p.id||'')+'" data-photo-revision="'+html(p.photo_revision||'')+'" data-photo-locked="'+(manual||p.image_url_locked?'1':'0')+'" data-photo-manual="'+(manual?'1':'0')+'" data-product-name="'+html(p.name||'')+'" data-product-brand="'+html(p.brand||'')+'" data-product-pack="'+html(p.pack_size||'')+'" data-product-barcode="'+html(p.barcode||'')+'"';
 return visual?'<img class="item-photo '+size+(catalogPreviewKinds.get(visual)==='transparent'||isImmutableCatalogAsset(visual)?' photo-cutout-applied':'')+'"'+attrs+' src="'+html(visual)+'" alt="'+html(p.name)+' product" loading="lazy" decoding="async" referrerpolicy="no-referrer"/>':'<span class="item-photo '+size+' photo-empty"'+attrs+' aria-label="'+photoStatus+'" title="'+photoStatus+'">'+uiIcon('products')+'</span>';
}
function replaceWithRepairPlaceholder(el){
 const span=document.createElement('span');span.className=el.className.replace(/\bphoto-cutout-applied\b|\bphoto-crop-only\b|\bphoto-targeted-repair\b/g,'').trim()+' photo-empty';Object.assign(span.dataset,el.dataset);span.setAttribute('aria-label','Photo under repair');span.title='Photo under repair';span.innerHTML=uiIcon('products');el.replaceWith(span);
}

const ownerRepairIdsV563=new Set(["ccc797f2-982e-4ac4-9f06-4cf6319ef28c","fdd0498e-d1ee-4ac3-b833-6181cdb1e217","1e8a7920-984e-4411-a229-9e23d283c454","53975f76-83aa-47cf-9aaa-6d416a0c2c9a","a857cdb9-9a07-4ca9-adef-e8666ced16d8","9d07034e-6c8c-4af4-bec6-439d325adf86","604a9b0f-de7b-4506-851a-b5f01622f694","78f7908a-720f-4158-a512-4fa084413320","b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd","f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1","5c148bd6-854f-4588-ba95-086dfd145c7c","7291e505-2c91-46ed-99d6-5471237c6e0c","a549ffbf-d586-42e9-895d-1ec26006b266","dda97531-4d72-41b8-9750-636a19e5f2c9","40398a9b-39e1-4070-b88e-84442bc4e157","33c9e86c-a288-4d90-9d5c-049e106f1c89","b322b564-fedc-4250-8b3e-a7facf4c6383","46caaef6-0ba9-4992-a227-b4fa4929c608","93bbc158-2aab-4e29-8f29-081f39e41b8f","db93a272-5ce8-4f69-9835-85b847d60878","db09e717-27f6-4e8f-817e-a3a0ddb90b8b","9aa4321d-f28b-4168-8d90-f703632a94cf","7e7c33d4-846a-4f7f-8a14-02109274fd58","f0a246a0-df2f-4066-9f1e-76d6649a045f","454e3289-a214-42b5-bb1f-93aeeba17fa1","b401f5c8-20b3-4c9a-8399-a4373fa9b56d","956cbe3f-bb5f-4a84-b102-226419b89f5a"]);
const ownerRepairSourcesV563=new Map([["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzr4tY2jUajPA6EUq9sFypQjjBslJbZs7eRjzBamWlUA&s=10",{"id":"fdd0498e-d1ee-4ac3-b833-6181cdb1e217","url":"https://store.iloilosupermart.com/wp-content/uploads/2020/05/79874564.png","barcode":"4801668603659","pack":"30g"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeUeojnExjx8222uDnKXBGJGC9QyKYaI8EUoQQiCZnHg&s",{"id":"1e8a7920-984e-4411-a229-9e23d283c454","url":"https://primomart.ph/cdn/shop/files/4807770500008_85539cf0-c7b7-4026-9d61-65fd0ecfa135_1200x1200.jpg?v=1754890097","barcode":"4807770500008","pack":"225mL"}],["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeJTnBaOQ0XOcidfJXH51fEdAR9M94YblravTsQ2CeuA&s=10",{"id":"f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1","url":"https://sukigrocer.com/cdn/shop/files/S9ee6f39a45214b08a53e8721b034a8bbz.jpg?v=1726033462","barcode":"","pack":"180mL"}]]);
function verifiedRepairSource(url){const a=ownerRepairSourcesV563.get(basePhotoUrl(url));const p=a&&state.products.find(p=>p.id===a.id&&p.image_url===basePhotoUrl(url)&&!catalogSourceLocked(url)&&String(p.barcode||'')===a.barcode&&String(p.pack_size||'')===a.pack);if(!p)return '';try{return cutoutProxyHosts.has(new URL(a.url).hostname)?a.url:''}catch{return ''}}
const screenshotRepairV563=/lampein.*(?:small|large)|cerelac.*rice|rebisco.*plain|nature.?s? spring.*distilled|perla.*white|smart dishwashing paste|great taste.*(?:choco|white)|kopiko.*(?:supreme|twin|blanca)|(?:silver swan|ss).*soy sauce.*100|cornetto max|selecta.*(?:3.in.1|choco berry|creamdae)|sorbetes.*choco|vanilla nut|young master|ajinomoto ginisa|doowee donut/i;
function catalogRepairPriority(url){if(markedForUrl(url)?.status==='retry')return true;return !catalogSourceLocked(url)&&state.products.some(p=>p.active!==false&&!p.merged_into&&revisedPhotoUrl(p.image_url,p)===url&&(/lady.s choice.*sandwich spread|great taste.*white|master chef.*condens|goodnom|crispy coating|\blm\b.*(?:chicken|labuyo|sweet)|lucky me.*(?:chicken|labuyo|sweet)|coffee mate/i.test(p.name||'')||ownerRepairIdsV563.has(p.id)||screenshotRepairV563.test(p.name||'')));}
function catalogSourceLocked(url){return isImmutableCatalogAsset(url);} // Photo locks protect the source URL, not a reversible alpha display preview.
function qcCurrent(url){return photoJournal.get(url)?.pipeline===566;}
function qcNeedsReview(url){if(reportedLidLoss952(catalogProductForSource(url),url))return false;if(photoMismatch600(catalogProductForSource(url),basePhotoUrl(url))||markedForUrl(url)?.status==='source-mismatch')return false;const r=photoJournal.get(url);if(catalogSourceLocked(url)||publishedRepair(catalogProductForSource(url),url))return false;if(qcVerifiedRecord(r)||inspectedCatalogAsset(catalogProductForSource(url),url))return false;return r?.repairVersion!==597||r.status==='pending'||(r.nextAttempt!=null&&r.nextAttempt<=Date.now()&&(r.attempts||0)<3);}
function repairDeferred(status){return ['quota_exhausted','local_quota_exhausted','provider_cooldown','credential_or_access_error','model_unavailable','not_configured','free_provider_not_configured','provider_unavailable','provider_error','unavailable'].includes(status);}
function repairRetryAt(status,now=Date.now()){return now+(['quota_exhausted','local_quota_exhausted'].includes(status)?86400000:status==='provider_cooldown'?900000:status==='local-only'?86400000:3600000);}
async function repairFingerprint(blob,label){try{const hash=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')+'|'+label;}catch{return '';}}
function observeVerifiedRepairDisplays(){for(const [url,visual] of state.cutoutCache){if(qcVerifiedRecord(photoJournal.get(url)))applyCatalogCutout(url,visual);}}
function qcVerifiedRecord(r){return cleanPhotoLocked(r);}
function qcReadyPreview(url){const r=photoJournal.get(url),v=state.cutoutCache.get(url);return qcVerifiedRecord(r)&&v&&catalogPreviewKinds.get(v)==='transparent'?v:'';}
function qcIdentityLabel(url){const p=state.products.filter(p=>p.active!==false&&!p.merged_into&&revisedPhotoUrl(p.image_url,p)===url);if(p.length!==1)return '';const x=p[0];const pack=String(x.pack_size||'').trim();const label=[x.brand,x.name].filter(Boolean).join(' ').trim();if(!pack)return '';return publicLabel(label.slice(0,Math.max(0,79-pack.length)).trim()+' '+pack);}
function qcSourceSafe(r){return r?.identity==='match'&&r.confidence>=.9&&Array.isArray(r.issues)&&!r.issues.some(x=>['damaged-package','distorted','private-content','multiple-objects','uncertain'].includes(x));}
function qcGeminiAllowed(uid,raw){try{return Boolean(owner()&&uid&&localStorage.getItem('jhb-public-product-photo-consent-v223:'+uid)==='yes'&&cutoutProxyHosts.has(new URL(raw).hostname));}catch{return false;}}
async function qcGemini(blob,uid,current,background='white',label=''){const sample=await publicPhotoSample(blob,{background});if(!sample||!current()||!label)return null;return geminiTask(db,uid,{task:'image_quality',image:sample,label,consent:true,nonce:crypto.randomUUID()},current);}

function staticCatalogPreview(url){
 const a=catalogRepairedAssetsV558.get(url);
 if(!a||unavailableRepairedAssetsV558.has(url)||requiresOriginalPhoto(basePhotoUrl(url)))return '';
 const matches=state.products.filter(p=>p.active!==false&&!p.merged_into&&p.image_url===url);
 if(matches.length!==1)return '';
 const p=matches[0];
 if(p.id!==a.id||String(p.barcode||'')!==a.barcode||String(p.pack_size||'')!==a.pack||p.image_url_locked||p.photo_revision||p.image_backup_path||state.productPhotos.some(x=>x.product_id===p.id))return '';
 const visual=location.origin+'/catalog-repaired-assets/'+a.file;
 catalogPreviewKinds.set(visual,'transparent');return visual;
}
function usableCatalogPreview(url){if(catalogSourceLocked(url))return '';const p=catalogProductForSource(url);if(p)return inspectedCatalogAsset(p,url)||qcReadyPreview(url);const repaired=qcReadyPreview(url);if(repaired)return repaired;const visual=state.cutoutCache.get(url);return visual&&(catalogPreviewKinds.get(visual)==='transparent'||catalogPreviewKinds.get(visual)==='preserved'||state.offline||!navigator.onLine)?visual:''}
function rememberCatalogPreview(url,visual){const old=state.cutoutCache.get(url);state.cutoutCache.set(url,visual);applyCatalogCutout(url,visual);if(old&&old!==visual){catalogPreviewKinds.delete(old);if(String(old).startsWith('blob:'))URL.revokeObjectURL(old)}}

const cutoutSelector='.staff-product-tile img.item-photo,.owner-product-tile img.item-photo,img.item-photo[data-catalog-photo],.product-detail-dialog .product-display-stage img[data-cutout-source],img.saved-scan-image,img.staff-estimate-photo,img.public-photo';
let catalogCutoutRunning=0;
function applyCatalogCutout(url,visual){
 if(catalogSourceLocked(url))return;const p=catalogProductForSource(url);if(p)visual=strictCatalogVisual(p,url);if(!visual)return;
 // A slow or missing original may have already become a placeholder. Restore
 // the saved normalized image without needing the remote original again.
 document.querySelectorAll('span[data-catalog-photo].photo-empty').forEach(el=>{if(el.dataset.cutoutSource!==url)return;if(el.dataset.qcGate==='1'){const p=productBy(el.dataset.productId);if(!p||strictCatalogVisual(p,url,el.dataset.photoBackup,el.dataset.photoManual==='1')!==visual)return;}const img=document.createElement('img');Object.assign(img.dataset,el.dataset);img.className=el.className.replace(/\bphoto-empty\b/g,'').trim()+' photo-cutout-applied';img.alt=(el.dataset.productName||'Product')+' photo';img.classList.toggle('photo-crop-only',catalogPreviewKinds.get(visual)!=='transparent');img.src=visual;el.replaceWith(img);});
 document.querySelectorAll(cutoutSelector).forEach(el=>{
  if((el.dataset.cutoutSource||el.getAttribute('src'))!==url)return;
  if(el.dataset.qcGate==='1'){const p=productBy(el.dataset.productId);if(!p||strictCatalogVisual(p,url,el.dataset.photoBackup,el.dataset.photoManual==='1')!==visual)return;}
  if(!el.dataset.cutoutSource)el.dataset.cutoutSource=url;
  if(el.src!==visual)el.src=visual;
  el.classList.add('photo-cutout-applied');
  const kind=catalogPreviewKinds.get(visual)||'opaque';el.classList.toggle('photo-crop-only',kind!=='transparent');el.dataset.photoAlpha=kind;
  el.classList.toggle('photo-targeted-repair',Boolean(catalogRepairProfile(url)));
 });
}
function pumpCatalogCutouts(){
 if(studioRepairRunning||mediaWarmBusy||!photoActivity())return;
 while(catalogCutoutRunning<1&&catalogCutoutJobs.length&&!['gcash','receipts','checkout'].includes(state.page)&&!document.querySelector('dialog[open],.modalcover')){
  const url=catalogCutoutJobs.shift();
  catalogCutoutRunning++;
  void tryRemoteProductCutout({image_url:url})
   .finally(()=>{
    catalogQueuedUrls.delete(url);catalogCutoutRunning--;
    pumpCatalogCutouts();
   });
 }
}
function queueCatalogCutout(url){
 const reported981=catalogProductForSource(url);if(photoKnownWrong981(reported981,url))return;if(photoReport981(reported981)==='repair'){void repairReportedPhoto981(reported981,url);return;}
 if(reportedLidLoss952(catalogProductForSource(url),url))return;
 if(catalogSourceLocked(url)||publishedRepair(catalogProductForSource(url),url))return;
 if(!/^https:\/\/[^\s]+$/i.test(url)||requiresOriginalPhoto(basePhotoUrl(url)))return;
 if(usableCatalogPreview(url)&&!qcNeedsReview(url)){
  applyCatalogCutout(url,usableCatalogPreview(url));return;
 }
 if(!qcNeedsReview(url)&&!qcVerifiedRecord(photoJournal.get(url))&&!repairDue(photoJournal.get(url))&&!photoJournal.get(url)?.kind)return;
 if(photoJournal.get(url)?.repairVersion===597&&(cutoutRetryAt.get(url)||0)>Date.now())return;
 if(catalogQueuedUrls.has(url))return;
 // Deduplication and one worker bound concurrency; do not silently drop visible work.
 catalogQueuedUrls.add(url);catalogCutoutJobs.push(url);pumpCatalogCutouts();
}
const catalogObserver=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  catalogObserver.unobserve(target);
  const source=target.dataset.cutoutSource||target.getAttribute('src')||'';
  queueCatalogCutout(source);
 }
},{rootMargin:'260px 0px',threshold:.01});
function observeCatalogPhotos(){
 scheduleReportedPhotos981();
 mountVirtualCatalog(document,(id,mode)=>{const p=productBy(id);return p&&p.active!==false?catalogTile(p,mode):''},()=>{bindProductActions();if(!photoMountFrame623)photoMountFrame623=requestAnimationFrame(()=>{photoMountFrame623=0;observeGalleryMotion();primeNearbyPhotos()})});bindCatalogRails();observeGalleryMotion();primeNearbyPhotos();scheduleCatalogMediaWarm();
 catalogObserver?.disconnect();
 const photos=document.querySelectorAll(cutoutSelector+',span[data-qc-gate="1"][data-cutout-source]');
 for(let img of photos){
  if(img.dataset.qcGate==='1'){const p=productBy(img.dataset.productId),source=img.dataset.cutoutSource||'';const visual=strictCatalogVisual(p,source,img.dataset.photoBackup,img.dataset.photoManual==='1');if(visual){if(img instanceof HTMLImageElement){if(img.getAttribute('src')!==visual)img.src=visual;img.classList.toggle('photo-cutout-applied',catalogPreviewKinds.get(visual)==='transparent'||isImmutableCatalogAsset(visual));}else{const restored=document.createElement('img');Object.assign(restored.dataset,img.dataset);restored.className=img.className.replace(/\bphoto-empty\b/g,'').trim();restored.alt=(img.dataset.productName||'Product')+' photo';restored.loading='lazy';restored.referrerPolicy='no-referrer';restored.src=visual;img.replaceWith(restored);img=restored;}if(source&&(qcNeedsReview(source)||qcVerifiedRecord(photoJournal.get(source))&&!qcReadyPreview(source))){if(catalogObserver)catalogObserver.observe(img);else queueCatalogCutout(source);}continue;}if(img instanceof HTMLImageElement){replaceWithRepairPlaceholder(img);continue;}if(source){if(catalogObserver)catalogObserver.observe(img);else queueCatalogCutout(source);}continue;}
  const current=img.getAttribute('src')||'';
  // The photo recovery script can replace a missing or unavailable source.
  // A changed HTTPS source must be processed too, not hidden by an old cache key.
  if(/^https:\/\//i.test(current)&&!current.startsWith(location.origin+'/catalog-repaired-assets/')&&current!==img.dataset.cutoutSource&&basePhotoUrl(img.dataset.cutoutSource)!==current&&img.dataset.photoBackup!==current){
   img.dataset.cutoutSource=current;img.classList.remove('photo-cutout-applied');
  }
  const url=img.dataset.cutoutSource||current;
  if(usableCatalogPreview(url)){const visual=usableCatalogPreview(url);if(img.src!==visual)img.src=visual;img.classList.add('photo-cutout-applied');img.classList.toggle('photo-crop-only',catalogPreviewKinds.get(visual)!=='transparent');continue}
  if(catalogObserver)catalogObserver.observe(img);
  else if(img.getBoundingClientRect().top<innerHeight+240)queueCatalogCutout(url);
 }
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){observeCatalogPhotos();pumpCatalogCutouts()}});
document.addEventListener('error',e=>{const img=e.target;if(!(img instanceof HTMLImageElement)||!img.matches(cutoutSelector))return;if(img.dataset.qcGate==='1'){const source=img.dataset.cutoutSource||'',p=productBy(img.dataset.productId),key=img.dataset.productId+'|'+source;let failed=failedRestoredPhotosV568.get(key);if(!failed){failed=new Set();failedRestoredPhotosV568.set(key,failed);}failed.add(img.getAttribute('src')||img.src);failed.add(img.src);if(img.src.includes('/catalog-verified-v566/'))unavailablePublishedV566.add(img.dataset.productId);if(img.src.includes('/catalog-repaired-assets/')&&!isImmutableCatalogAsset(source))unavailableRepairedAssetsV558.add(basePhotoUrl(source));if(img.src.includes('/__integrity_product_cutout_v575__/')||img.src.startsWith('blob:')){state.cutoutCache.delete(source);catalogPreviewKinds.delete(img.src);}const fallback=strictCatalogVisual(p,source,img.dataset.photoBackup,img.dataset.photoManual==='1');if(fallback){img.classList.toggle('photo-cutout-applied',catalogPreviewKinds.get(fallback)==='transparent'||isImmutableCatalogAsset(fallback));img.src=fallback;}else replaceWithRepairPlaceholder(img);if(source)queueCatalogCutout(source);return;}if(isImmutableCatalogAsset(img.dataset.cutoutSource)&&img.dataset.photoLocked==='1')return;if(img.src.startsWith(location.origin+'/catalog-repaired-assets/')){const source=img.dataset.cutoutSource;if(!source)return;unavailableRepairedAssetsV558.add(source);catalogPreviewKinds.delete(img.src);img.classList.remove('photo-cutout-applied','photo-crop-only');img.src=img.dataset.photoBackup||source;queueCatalogCutout(source);return}if(!img.src.includes('/__integrity_product_cutout_v575__/'))return;const url=img.dataset.cutoutSource;if(!url)return;const local=state.cutoutCache.get(url);if(local===img.src){state.cutoutCache.delete(url);catalogPreviewKinds.delete(local)}img.dataset.j550LocalRecovery='1';setTimeout(()=>delete img.dataset.j550LocalRecovery,0);img.classList.remove('photo-cutout-applied','photo-crop-only');img.src=img.dataset.photoBackup||url;offlineCutoutMisses.delete(url);queueCatalogCutout(url);},true);
document.addEventListener('load',e=>{
 const img=e.target;if(!(img instanceof HTMLImageElement)||!img.matches(cutoutSelector)||!img.classList.contains('photo-cutout-applied')||catalogPreviewKinds.has(img.src))return;
 try{const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,64,64);const kind=photoAlphaKind(ctx.getImageData(0,0,64,64).data,64,64);img.classList.toggle('photo-crop-only',kind!=='transparent');img.dataset.photoAlpha=kind;c.width=c.height=1;}catch{}
},true);
let recoveredPhotoTimer;
if(typeof MutationObserver!=='undefined')new MutationObserver(changes=>{
 if(!changes.some(m=>m.type==='attributes'&&m.target.matches?.(cutoutSelector)&&!catalogPreviewKinds.has(m.target.src)||
  m.type==='childList'&&[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(cutoutSelector)||n.querySelector?.(cutoutSelector)))))return;
 clearTimeout(recoveredPhotoTimer);recoveredPhotoTimer=setTimeout(observeCatalogPhotos,150);
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});

let onlineTimer=null,onlineController=null,aiVisionModel=null;
const avatarUrl=(p=state.profile)=>p?.avatar_path?db.storage.from('profile-photos').getPublicUrl(p.avatar_path).data.publicUrl:null;
const avatarMarkup=(p=state.profile)=>avatarUrl(p)?`<img src="${html(avatarUrl(p))}" alt="Profile photo" loading="lazy"/>`:html((p?.full_name||'J').trim().slice(0,1).toUpperCase());
let nativeLastInteraction610=0;document.addEventListener('pointerdown',()=>{nativeLastInteraction610=Date.now()},{passive:true});document.addEventListener('keydown',()=>{nativeLastInteraction610=Date.now()},{passive:true});
const warn=(s,good=false)=>{if(good&&Date.now()-nativeLastInteraction610<15000&&/\b(?:saved|recorded|claimed|posted|completed)\b/i.test(String(s)))feedback892.play(state.user?.id,'success',{hidden:document.hidden});const n=$('#toast');if(n)showStoreNotice(n,$('#storeNoticeStatus'),s,good?'#247550':'#8b4a30');else alert(s)};
document.addEventListener('jhb:store-notice',event=>{const n=$('#toast');if(!n||typeof event.detail?.message!=='string')return;event.preventDefault();showStoreNotice(n,$('#storeNoticeStatus'),event.detail.message)});
const errorMsg=e=>e?.message||String(e);
const options=(items,choice='')=>items.map(x=>`<option value="${html(x.id)}" ${choice===x.id?'selected':''}>${html(x.name)}</option>`).join('');
function categoryOptions(product){
 const selected=product?.category_manual?categoryOf(product):'';
 return '<option value="">Automatic</option>'+CATEGORY_ORDER.slice().sort((a,b)=>a.localeCompare(b)).map(category=>
  '<option value="'+html(category)+'" '+(selected===category?'selected':'')+'>'+html(category)+'</option>').join('');
}
function productCategoryFields(values){
 const selected=CATEGORY_ORDER.includes(values.category)?values.category:'';
 return {category:selected||suggestCategory(values,state.products).category,category_manual:Boolean(selected)};
}
function bindBrandAutocomplete(editor){
 const brand=editor?.querySelector('input[name="brand"]');
 if(!brand||!state.brandReferences.length)return;
 const list=document.createElement('datalist');list.id='ownerKnownBrands';
 for(const name of [...new Set(state.brandReferences.map(x=>x.brand))].sort((a,b)=>a.localeCompare(b))){
  const option=document.createElement('option');option.value=name;list.append(option);
 }
 brand.setAttribute('list',list.id);editor.append(list);
}
function bindAutomaticCategory(editor){
 if(!editor)return;
 const category=editor.elements.namedItem('category');
 let geminiTimer,geminiSequence=0;
 const showCategory=()=>{
  const name=editor.elements.namedItem('name').value.trim();
  const brand=editor.elements.namedItem('brand').value.trim();
  const proposed=name?suggestCategory({name,brand},state.products).category:'';
  category.options[0].textContent=proposed?'Automatic · '+proposed:'Automatic';
  clearTimeout(geminiTimer);const seq=++geminiSequence,uid=state.user?.id,phrase=publicLabel([brand,name,editor.elements.namedItem('pack_size')?.value||''].filter(Boolean).join(' '));
  if(owner()&&!state.offline&&phrase&&['Other','General',''].includes(proposed||'')&&!category.value)geminiTimer=setTimeout(async()=>{const current=()=>editor.isConnected&&state.user?.id===uid&&owner()&&seq===geminiSequence&&!category.value;const result=await geminiTask(db,uid,{task:'category',label:phrase},current);const suggested=result?.result?.category;if(!current()||!CATEGORY_ORDER.includes(suggested)||suggested==='Other')return;category.options[0].textContent='Automatic · local '+(proposed||'Other')+' · Gemini suggests '+suggested+' (select to apply)';},1100);
  if(name){
   const missing=inferredCatalogPatch({
    name,brand,pack_size:editor.elements.namedItem('pack_size')?.value||'',active:true
   },state.brandReferences).patch;
   const brandInput=editor.elements.namedItem('brand');
   if(brandInput&&!brandInput.value.trim()&&!brandInput.dataset.userEdited&&missing.brand){
    brandInput.value=missing.brand;brandInput.dataset.smartSuggested='1';
   }
   const sizeInput=editor.elements.namedItem('pack_size');
   if(sizeInput&&!sizeInput.value.trim()&&!sizeInput.dataset.userEdited&&missing.pack_size){
    sizeInput.value=missing.pack_size;sizeInput.dataset.smartSuggested='1';
   }
  }
 };
 editor.addEventListener('input',event=>{
  if(['brand','pack_size'].includes(event.target.name)&&event.isTrusted)
   event.target.dataset.userEdited='1';
  if(['name','brand','pack_size'].includes(event.target.name))showCategory();
 });
 showCategory();
}
async function query(t,fields='*',opts={}){let q=db.from(t).select(fields);if(opts.order)q=q.order(opts.order,{ascending:false});if(opts.limit)q=q.limit(opts.limit);const {data,error}=await entryDeadline854(q,20000,'Store data');if(error)throw error;return data||[]}
let nativeCatalogLoading617=false;
function nativeCatalogSkeleton617(){return '<div class="native-loading617" role="status" aria-label="Loading approved catalog"><span>Loading products…</span><div aria-hidden="true">'+Array.from({length:6},()=>'<i></i>').join('')+'</div></div>';}
const OWNER_DISCOVERY_LIMIT=250;
let ownerHandoverLoad=null;
function signalOwnerHandoverLoad(load,status){if(ownerHandoverLoad!==load)return;load.status=status;document.querySelector('.aura-owner-preview details')?.dispatchEvent(new Event('handovercoverage'))}
function ownerHandoverCoverage(account){return ownerHandoverLoad?.account===account&&ownerHandoverLoad.epoch===authRefreshVersion?ownerHandoverLoad.status:'unavailable'}
async function load(){if(!state.profile)return;if(state.offline){render();return;}const uid=state.user?.id,role=state.profile.role,epoch=authRefreshVersion;const current=()=>uid&&state.user?.id===uid&&state.profile?.role===role&&authRefreshVersion===epoch&&!state.offline&&(!handoverLoad||ownerHandoverLoad===handoverLoad);const handoverLoad=owner()?{account:uid,epoch,status:'loading'}:null;if(handoverLoad){ownerHandoverLoad=handoverLoad;signalOwnerHandoverLoad(handoverLoad,'loading');}const initial=state.products.length===0;const loading=initial&&!state.cacheAsOf&&!nativeCatalogLoading617;if(loading){nativeCatalogLoading617=true;if(['products','catalog'].includes(state.page))render();}try{const [basic,productPhotos,brandReferences]=await Promise.all([
  query('products','*',{order:'created_at'}),
  query('product_photos','id,product_id,storage_path,angle,is_primary,created_at',{order:'created_at'}),
  state.brandReferences.length?Promise.resolve(state.brandReferences):
   query('brand_product_reference','ref_key,department,segment,brand,product_line,entry_kind,search_terms,regulatory_note',{limit:500}).catch(()=>state.brandReferences)
 ]);if(!current())return;const priorCatalog=catalogSignature(state.products,state.productPhotos);nativeCatalogLoading617=false;state.products=basic;state.productPhotos=productPhotos;state.brandReferences=brandReferences;void refreshBackgroundPhotos602();await hydratePhotoJournal();if(!current())return;
 void syncSharedKnowledge(db,uid,current);void syncVisualKnowledge(db,uid,basic,current);
 // Save core lookup immediately, even if an optional owner report fails.
 persistApprovedCache({coreOnly:true});if(owner())void warmReceiptSnapshot(db,uid,current);
 if((initial||lastRenderedOffline===true)&&['lookup','catalog','products'].includes(state.page)){render();}
 // Refunds and owner settings are independent of the reporting queries.
 // Attach rejection handlers immediately and await the same results below.
 const extras=Promise.all([query('sale_refunds','*',{order:'created_at'}),query('sale_refund_items'),owner()?db.rpc('refund_code_status'):null,owner()?db.from('owner_review_reads').select('last_read_at').eq('user_id',uid).maybeSingle():null]).then(value=>({value}),error=>({error}));
 if(owner()){const [suppliers,stock,costs,purchases,items,sales,lines,ct,prices,team,staffInvites,discoveries,discoverySources,discoveryMatches,staffEstimateRecords,packagingRules]=await Promise.all([
 query('suppliers'),query('stock_balances'),query('product_costs'),query('purchases','*',{order:'created_at'}),query('purchase_items'),query('sales','*',{order:'created_at'}),query('sale_items'),query('sale_costs'),query('price_history','*',{order:'changed_at'}),query('profiles','user_id,full_name,role,active,created_at,avatar_path'),query('staff_invites','id,created_at,expires_at,used_at,revoked_at',{order:'created_at'}),query('product_discoveries','*',{order:'last_seen',limit:OWNER_DISCOVERY_LIMIT}),query('product_discovery_sources','*',{order:'last_seen',limit:1000}),query('discovery_match_flags','*',{limit:1000}),query('staff_price_estimates','id,product_name,brand,pack_size,barcode,status,submission_action',{order:'created_at',limit:500}).then(rows=>rows.filter(row=>row.submission_action==='explicit_staff_estimate')).catch(()=>[]),query('product_packaging_rules_v63','*',{limit:500}).catch(()=>[])]);
 if(!current())return;Object.assign(state,{suppliers,stock,costs,purchases,purchaseItems:items,sales,saleItems:lines,saleCosts:ct,priceHistory:prices,team,staffInvites,discoveries,discoverySources,discoveryMatches,staffEstimateRecords,packagingRules});if(handoverLoad)signalOwnerHandoverLoad(handoverLoad,discoveries.length>=OWNER_DISCOVERY_LIMIT?'limited':'ready');
 }else{const [sales,lines]=await Promise.all([query('sales','*',{order:'created_at'}),query('sale_items')]);if(!current())return;state.sales=sales;state.saleItems=lines;}
 const extraResult=await extras;if(!current())return;if(extraResult.error)throw extraResult.error;
 const [refunds,refundItems,refundStatus,reviewRead]=extraResult.value;state.refunds=refunds;state.refundItems=refundItems;
 if(owner()){state.refundCodeConfigured=!!refundStatus?.data?.configured;state.reviewLastRead=reviewRead?.data?.last_read_at||'2000-01-01T00:00:00Z';}
 persistApprovedCache();savedBarcodeScans.clearApproved();
 if(state.lookup)state.lookup=state.products.find(p=>p.id===state.lookup.id&&p.active!==false)||null;
 state.cart=state.cart.filter(line=>state.products.some(p=>p.id===line.id&&p.active!==false));
 if(!['products','catalog','lookup'].includes(state.page)||lastRenderedOffline!==state.offline||priorCatalog!==catalogSignature(state.products,state.productPhotos)||!document.querySelector('.j361-shell'))render();scheduleSmartCatalogAudit();
 if(navigator.onLine&&!navigator.connection?.saveData)scheduleOfflinePreparation();
 if(owner())void syncQueuedReceipts();
 if(offlineSales().length)void syncOfflineSales();
 void syncOfflineEstimates();
 if(owner()){void syncOwnerStockCounts();void syncBakeryRecords(db,uid,()=>current()&&owner()&&navigator.onLine).catch(()=>{});}
 }catch(e){if(current()){if(handoverLoad?.status==='loading')signalOwnerHandoverLoad(handoverLoad,'unavailable');nativeCatalogLoading617=false;warn('Could not load all live data: '+errorMsg(e));if(!navigator.onLine){state.offline=true;if(!allowedOfflinePage(state.page,owner()))state.page='lookup';}render()}}}
let catalogRefreshTimer,catalogRenderingTimer,estimateRefreshTimer,catalogLightInFlight;
function catalogNeedsRerender(){
 return ['products','pricing','lookup','catalog','checkout'].includes(state.page);
}
function deferCatalogRender(){
 if(catalogRenderingTimer)return;
 catalogRenderingTimer=setTimeout(()=>{
  catalogRenderingTimer=null;
  if(!state.profile||state.offline||!catalogNeedsRerender())return;
  if(state.busy||state.scanning||document.hidden||document.querySelector('dialog[open],.modalcover')||
     document.activeElement?.matches('input,textarea,select,[contenteditable=true]')){catalogRenderingTimer=setTimeout(()=>{catalogRenderingTimer=null;if(!document.hidden)deferCatalogRender();},2000);return;}
  if(state.page==='products'){refreshProductCatalogPanel();return;}
  if(state.page==='catalog'){const host=$('#staffCatalogResults');if(host){host.innerHTML=staffCatalogResults();observeCatalogPhotos();bindStaffCatalogMore();return;}}
  if(state.page==='checkout'&&refreshCart623()){const matches=$('#lookupMatches');if(matches)matches.innerHTML=checkoutMatches623();bindDelegatedLookup();return;}
  if(state.page==='lookup'&&$('#lookupMatches')){updateLookupUI();return;}
  render();
 },650);
}
async function refreshCatalogLight(){
 if(catalogLightInFlight||!state.profile||state.offline)return catalogLightInFlight;
 const uid=state.user?.id,role=state.profile.role,epoch=authRefreshVersion;
 const work=(async()=>{
  const [products,photos]=await Promise.all([
   query('products','*',{order:'created_at'}),
   query('product_photos','id,product_id,storage_path,angle,is_primary,created_at',{order:'created_at'})
  ]);
  if(state.user?.id!==uid||state.profile?.role!==role||authRefreshVersion!==epoch||state.offline)return;
  const changed=catalogSignature(state.products,state.productPhotos)!==catalogSignature(products,photos);state.products=products;state.productPhotos=photos;
  if(state.lookup)state.lookup=products.find(p=>p.id===state.lookup.id&&p.active!==false)||null;
  state.cart=state.cart.filter(row=>products.some(p=>p.id===row.id&&p.active!==false&&!p.merged_into));
  persistApprovedCache();savedBarcodeScans.clearApproved();if(changed)deferCatalogRender();
 })().catch(()=>{}).finally(()=>{if(catalogLightInFlight===work)catalogLightInFlight=null});
 catalogLightInFlight=work;return work;
}
function queueCatalogRefresh(){
 if(!state.profile||state.offline)return;
 clearTimeout(catalogRefreshTimer);
 catalogRefreshTimer=setTimeout(()=>{
  catalogRefreshTimer=null;
  if(!state.profile||state.offline)return;
  if(state.busy||document.querySelector('dialog[open],.modalcover'))return queueCatalogRefresh();
  void refreshCatalogLight();
 },850);
}
function handleRealtimeProduct(payload){
 if(!state.profile||state.offline)return;
 const item=payload?.new;
 // Realtime UPDATE rows normally include the full new record. Do not query
 // 15+ Owner tables or rebuild the whole app for each Staff metadata update.
 if(!item?.id||!item?.name||!item?.sku||item.selling_price===undefined){
  queueCatalogRefresh();return;
 }
 const index=state.products.findIndex(p=>p.id===item.id),previous=state.products[index];
 if(index>=0)state.products[index]={...state.products[index],...item};
 else state.products.push(item);
 invalidateProductIndex598();
 if(state.lookup?.id===item.id)state.lookup=state.products.find(p=>p.id===item.id);
 if(item.active===false||item.merged_into)state.cart=state.cart.filter(x=>x.id!==item.id);
 persistApprovedCache();savedBarcodeScans.clearApproved();if(previous&&catalogSignature([previous])===catalogSignature([item]))return;if(['products','catalog'].includes(state.page)&&canPatchCatalogProduct(previous,item)&&!state.busy&&!document.querySelector('dialog[open],.modalcover')){const tile=document.querySelector('[data-editproduct="'+CSS.escape(item.id)+'"],[data-catalog-product="'+CSS.escape(item.id)+'"]');if(tile){const node=state.page==='products'?tile.closest('.owner-product-tile'):tile;if(node){const tpl=document.createElement('template');tpl.innerHTML=catalogTile(state.products[index],state.page==='products'?'owner':'staff');node.replaceWith(tpl.content);bindProductActions();observeCatalogPhotos();return}}}deferCatalogRender();
}
function refreshStaffEstimateQueue(){
 if(!owner()||state.offline)return;
 clearTimeout(estimateRefreshTimer);
 const uid=state.user?.id,epoch=authRefreshVersion;
 estimateRefreshTimer=setTimeout(async()=>{
  if(!owner()||state.offline||state.user?.id!==uid||authRefreshVersion!==epoch)return;
  const {data,error}=await db.from('staff_price_estimates')
   .select('id,product_name,brand,pack_size,barcode,status,submission_action')
   .eq('status','pending').eq('submission_action','explicit_staff_estimate')
   .order('created_at',{ascending:false}).limit(250);
  if(!error&&owner()&&!state.offline&&state.user?.id===uid&&authRefreshVersion===epoch){state.staffEstimateRecords=data||[];const badge=document.querySelector('[data-page="discoveries"] .nav-count');
   if(badge)badge.textContent=String(state.staffEstimateRecords.length);if(globalThis.Notification?.permission==='granted')void setNativeBadge630(state.staffEstimateRecords.length);
   window.dispatchEvent(new Event('jhb:estimate-queue-refresh'));
  }
 },900);
}
async function refreshAuth(){
 const attempt=++authRefreshVersion,wasProfile=state.profile,previousUser=state.user?.id;
 try{
  if(!navigator.onLine)throw Error('offline');
  const {data:{user},error:authError}=await entryDeadline854(db.auth.getUser(),22000,'Account verification');if(authError)throw authError;if(attempt!==authRefreshVersion)return;
  let profile=null;
  if(user){const {data,error}=await entryDeadline854(db.from('profiles').select('*').eq('user_id',user.id).maybeSingle(),15000,'Role verification');if(error)throw error;profile=data?.active?data:null;}
  if(attempt!==authRefreshVersion)return;
  const changed=previousUser!==user?.id||wasProfile?.role!==profile?.role;
  if(changed||!profile){clearAccountRecords();if(user?.id&&(!profile||wasProfile?.role&&wasProfile.role!==profile.role))await clearCatalogSnapshot(user.id);if(attempt!==authRefreshVersion)return;}
  state.user=user;state.profile=profile;state.offline=false;if(profile)rememberOfflineAccount(user.id);else forgetOfflineAccount();
  if(profile){if(!wasProfile||changed){restoreWorkspace();state.page=homeFor(profile.role,state.workspace);}entryNotice854('Account verified. Loading store records…');await load();}else render();
 }catch(e){if(attempt!==authRefreshVersion)return;
  if(navigator.onLine&&([400,401,403].includes(Number(e?.status))||/session_not_found|refresh_token_not_found|user_not_found|bad_jwt/i.test(String(e?.code||'')))){forgetOfflineAccount();await clearCatalogSnapshot(previousUser);if(attempt!==authRefreshVersion)return;clearAccountRecords();state.user=null;state.profile=null;state.offline=false;render();return;}
  if(navigator.onLine){warn('Unable to confirm sign-in. Checking the local lookup cache…');}
  try{const session=!navigator.onLine&&offlineAccount()?{user:{id:offlineAccount()}}:(await entryDeadline854(db.auth.getSession(),8000,'Session recovery')).data.session;if(attempt!==authRefreshVersion)return;if(await restoreOfflineCache(session,attempt))render();else if(attempt===authRefreshVersion){clearAccountRecords();state.offline=false;state.profile=null;render();}}catch{if(attempt===authRefreshVersion){clearAccountRecords();state.offline=false;state.profile=null;render();}}
 }
}

function authView(){
 const firstOwner=state.setupOpen===true;
 const tab=state.authTab;
 let content='';
 if(!configured){content='<div class="notice error">The application is not connected to its database. Contact the administrator.</div>';}
 else if(state.user&&!state.profile){
  const current=state.activateType==='staff'?'staff':'owner';
  content=`<div class="account-head"><span class="eyebrow">ACCOUNT ACTIVATION</span><h2>Finish setting up your access</h2><p>Signed in as <strong>${html(state.user.email)}</strong>. Your email must be verified to activate a role.</p></div>
   <div class="choice-row">${firstOwner?`<button type="button" class="choice ${current==='owner'?'active':''}" data-activate="owner">Owner</button>`:''}<button type="button" class="choice ${current==='staff'||!firstOwner?'active':''}" data-activate="staff">Staff</button></div>
   ${current==='owner'&&firstOwner?`<form id="claimOwnerForm" class="authform"><div class="field"><label>Full name</label><input name="full_name" autocomplete="name" required minlength="2" maxlength="80" placeholder="Your name"/></div><div class="field"><label>One-time Owner setup code</label><input name="setup_code" type="password" autocomplete="off" required placeholder="Owner activation code"/></div><button type="submit" class="btn auth-primary">Activate Owner account</button></form>`:
   `<form id="claimStaffForm" class="authform"><div class="field"><label>Staff invitation code</label><input name="invite_code" type="text" autocapitalize="off" autocomplete="off" spellcheck="false" required placeholder="Code from your Owner"/></div><button type="submit" class="btn auth-primary">Activate Staff account</button></form><p class="hintline">Ask your Owner to create an invitation under Team & access. Codes can only be used once.</p>`}
   <button type="button" class="btn outline auth-secondary" id="logout">Use another account</button>`;
 }else{
  const tabs=`<div class="auth-tabs" role="tablist" aria-label="Account access"><button type="button" class="${tab==='login'?'current':''}" data-authtab="login" aria-selected="${tab==='login'}">Sign in</button><button type="button" class="${tab==='staff'?'current':''}" data-authtab="staff" aria-selected="${tab==='staff'}">Join as Staff</button>${firstOwner?`<button type="button" class="${tab==='owner'?'current':''}" data-authtab="owner" aria-selected="${tab==='owner'}">First Owner</button>`:''}</div>`;
  if(tab==='staff')content=`${tabs}<div class="auth-heading"><h2>Create a Staff account</h2><p>Registration is by invitation from the bakery Owner.</p></div><form id="signupStaffForm" class="authform"><div class="field"><label>Full name</label><input name="full_name" required minlength="2" maxlength="80" autocomplete="name" placeholder="Full name"/></div><div class="field"><label>Email address</label><input name="email" type="email" required autocomplete="email" placeholder="staff@example.com"/></div><div class="field"><label>Staff invitation code</label><input name="invite_code" required autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Enter your invitation code"/></div><div class="field"><label>Create password</label><input name="password" type="password" required minlength="10" autocomplete="new-password" placeholder="At least 10 characters"/></div><div class="field"><label>Confirm password</label><input name="confirm_password" type="password" required minlength="10" autocomplete="new-password" placeholder="Repeat your password"/></div><button class="btn auth-primary" type="submit">Create Staff account</button></form><p class="hintline">Enter the invitation once. After confirming your email, simply sign in—no second form.</p>`;
  else if(tab==='owner'&&firstOwner)content=`${tabs}<div class="auth-heading"><h2>Set up the bakery Owner</h2><p>Only for the first account, using your private Owner setup code.</p></div><form id="signupOwnerForm" class="authform"><div class="field"><label>Full name</label><input name="full_name" required minlength="2" maxlength="80" autocomplete="name" placeholder="Your name"/></div><div class="field"><label>Email address</label><input name="email" required type="email" autocomplete="email" placeholder="owner@example.com"/></div><div class="field"><label>Create password</label><input name="password" type="password" required minlength="10" autocomplete="new-password" placeholder="At least 10 characters"/></div><div class="field"><label>Confirm password</label><input name="confirm_password" type="password" required minlength="10" autocomplete="new-password"/></div><div class="field"><label>Owner setup code</label><input name="setup_code" type="password" required autocomplete="off" placeholder="Private activation code"/></div><button class="btn auth-primary" type="submit">Create Owner account</button></form>`;
  else content=`${tabs}<div class="auth-heading"><h2>Welcome back</h2><p>Your store workspace—one secure sign-in.</p></div><form id="loginform" class="authform"><div class="field"><label>Email address</label><input name="email" type="email" autocomplete="username" required placeholder="you@example.com"/></div><div class="field"><label>Password</label><input name="password" type="password" autocomplete="current-password" required placeholder="Enter your password"/></div><button class="btn auth-primary" type="submit">Sign in to Johairah's <span>→</span></button><p id="loginStatus854" class="login-status854" role="status" aria-live="polite"></p></form><p class="hintline">New Staff? Select <b>Join as Staff</b> and enter your Owner's invitation code.</p>`;
 }
 return `<div class="auth-layout interactive-auth780 cinematic-auth800 flow-auth810 premiere-auth850 signature-auth951 aura-auth999"><section class="auth-story" aria-label="Johairah's Bakery"><div class="story-brand"><span class="brandmark"><img src="/icon-192.png" alt="Johairah’s Bakery logo" width="45" height="45"/></span><div><strong>Johairah's</strong><small>BAKERY & MINI STORE</small></div></div><div class="story-center"><span class="story-eyebrow">THE NEIGHBORHOOD STORE</span><h1>GOOD THINGS.<br><em>EVERY DAY.</em></h1><p>Smart price lookup, purchases, inventory and sales—built for the bakery floor and beyond.</p><div class="story-points"><span>◉ Instant price lookup</span><span>◎ Secure staff access</span><span>◈ Owner-approved prices</span></div></div><div class="story-footer">Designed for everyday work · Mobile to desktop</div></section><main class="auth-side"><div class="mobile-brand850" aria-label="Johairah’s Bakery and Mini Store"><img src="/icon-192.png" width="86" height="86" alt=""><strong>Johairah’s</strong><span>BAKERY &amp; MINI STORE</span></div><div class="j551-auth-theme"><div class="signature-theme-options913" role="group" aria-label="Color theme"><button type="button" data-j450-theme-choice="light" aria-pressed="false">Light</button><button type="button" data-j450-theme-choice="dark" aria-pressed="false">Dark</button><button type="button" data-j450-theme-choice="system" aria-pressed="false">Auto</button></div></div><div class="auth-card"><div class="auth-mobile-brand"><span class="brandmark"><img src="/icon-192.png" alt="Johairah’s Bakery logo" width="45" height="45"/></span><strong>Johairah's Bakery</strong></div>${state.authMessage?`<div class="notice success" role="status">${html(state.authMessage)}</div>`:''}${content}<p class="auth-privacy">🔒 Private store system · Secure account access</p></div><p class="auth-help">Need an invitation? Ask the bakery Owner.</p></main></div><div id="toast" aria-hidden="true"></div>`;
}
async function refreshSetupState(){
 if(!db)return;
 try{const {data,error}=await db.from('setup_state').select('owner_registration_open').eq('singleton',true).single();
   if(error)throw error;const changed=state.setupOpen!==!!data.owner_registration_open;state.setupOpen=!!data.owner_registration_open;
   if(!state.setupOpen&&state.authTab==='owner')state.authTab='login';if(changed&&!state.profile&&!state.busy&&!document.activeElement?.closest('form.authform'))render();
 }catch(e){console.warn('Owner registration status unavailable',e);state.setupOpen=null;}
}
async function claimOwner(name,code){
 const {error}=await db.rpc('claim_first_owner',{p_full_name:name.trim(),p_setup_code:code.trim()});
 if(error)throw error;
 state.authMessage='Your Owner account has been activated. Welcome to Johairah\'s Bakery!';
 await refreshSetupState();
 await refreshAuth();
 warn('Owner account created successfully',true);
}


let j313SidebarCollapsed=false;try{j313SidebarCollapsed=localStorage.getItem('j313-sidebar')==='collapsed'}catch{}
const sidebarGlyph=()=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 15h10"/></svg>';
const mobileSidebar650=matchMedia('(max-width:820px)');
function syncJ313Menu(open){
 const mobile=mobileSidebar650.matches;
 state.mobileNavOpen=Boolean(open&&mobile&&state.profile);
 const active=state.mobileNavOpen,side=$('#mainSidebar'),main=$('#mainContent'),dock=$('.bottom-nav'),scrim=$('#closeMenuScrim');
 if(!active&&side?.contains(document.activeElement)&&mobile)$('#j313TopMenu')?.focus({preventScroll:true});
 if(main)main.inert=active;if(dock)dock.inert=active;
 if(side){side.inert=mobile&&!active;side.classList.toggle('is-open',active);side.setAttribute('aria-hidden',String(mobile&&!active));}
 if(scrim){scrim.classList.toggle('visible',active);scrim.tabIndex=active?0:-1;}
 document.querySelectorAll('[data-j313-menu]').forEach(b=>b.setAttribute('aria-expanded',String(mobile?active:!j313SidebarCollapsed)));
 if(active&&side&&!side.contains(document.activeElement))$('#closeMobileMenu')?.focus({preventScroll:true});
}
mobileSidebar650.addEventListener?.('change',()=>syncJ313Menu(false));
function toggleJ313Menu(){if(matchMedia('(max-width:820px)').matches){const open=!state.mobileNavOpen;syncJ313Menu(open);if(open)$('#closeMobileMenu')?.focus({preventScroll:true});else $('#j313TopMenu')?.focus({preventScroll:true});return}j313SidebarCollapsed=!j313SidebarCollapsed;try{localStorage.setItem('j313-sidebar',j313SidebarCollapsed?'collapsed':'expanded')}catch{}$('.j313-shell')?.classList.toggle('j313-collapsed',j313SidebarCollapsed);document.querySelectorAll('[data-j313-menu]').forEach(b=>b.setAttribute('aria-expanded',String(!j313SidebarCollapsed)));if(j313SidebarCollapsed){const input=$('#j361NavQuery');if(input){input.value='';input.dispatchEvent(new Event('input'))}}}
function bindJ361Sidebar(){const query=$('#j361NavQuery'),nav=$('#mainSidebar .nav'),expand=$('#j361ExpandSearch');if(!query||!nav||!expand)return;const filter=()=>{const q=query.value.trim().toLowerCase();let visible=0;for(const group of nav.querySelectorAll('[data-rebirth-department950]')){let count=0;for(const el of group.querySelectorAll('.nav-link')){const match=!q||el.textContent.toLowerCase().includes(q)||String(el.dataset.page).toLowerCase().includes(q)||group.dataset.rebirthDepartment950.toLowerCase().includes(q);el.hidden=!match;if(match){visible++;count++}}group.hidden=count===0}nav.querySelector('.j361-nav-empty').hidden=visible!==0};query.addEventListener('input',filter);query.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();nav.querySelector('.nav-link:not([hidden])')?.click()}else if(e.key==='Escape'){e.stopPropagation();query.value='';filter()}});expand.onclick=()=>{if(j313SidebarCollapsed&&!matchMedia('(max-width:820px)').matches)toggleJ313Menu();query.focus()};}
// V951: Each route declares its own composition; no operational controls are duplicated.
function signaturePage951(page){
 const map={admin:'command',dashboard:'finance',smart:'intelligence',lookup:'scan',catalog:'market',products:'market',checkout:'register',gcash:'payment',inventory:'stock',discoveries:'review',pricing:'price',receipts:'receiving',suppliers:'directory',compare:'comparison',sales:'report',transactions:'journal',team:'people',profile:'account'};
 return Object.hasOwn(map,page)?map[page]:'command';
}

/* LUXE V980: reversible, local interaction views. Existing authenticated actions remain authoritative. */
function luxeStockStatus980(value){if(value===null||value===undefined||value===''||!Number.isFinite(Number(value))||Number(value)<0)return 'untracked';const n=Number(value);return n===0?'out':n<5?'low':'in'}
function luxeReceiptEvidence980(text,line){const raw=String(text||'');const target=String(line||'').trim();if(!target)return {before:'',match:'',after:raw.slice(0,16000)};const start=raw.indexOf(target);if(start<0)return {before:'',match:'',after:raw.slice(0,16000)};return {before:raw.slice(Math.max(0,start-1800),start),match:target,after:raw.slice(start+target.length,start+target.length+1800)}}
function luxeDialog980(label,body,bindContent){
 if(!state.profile||state.busy||state.scanning||document.querySelector('dialog[open],.modalcover'))return;
 const uid=state.user?.id,workspace=selectedWorkspace(),opener=document.activeElement;
 const d=document.createElement('dialog');d.className='luxe-dialog980';d.setAttribute('aria-label',label);
 d.innerHTML='<header><h2>'+html(label)+'</h2><button type="button" class="luxe-close980" aria-label="Close">×</button></header><div class="luxe-dialog-body980">'+body+'</div>';
 const current=()=>Boolean(d.isConnected&&state.profile&&state.user?.id===uid&&selectedWorkspace()===workspace&&!state.busy&&!state.scanning);
 const follow=fn=>{if(!current())return;d.close();fn()};
 d.querySelector('.luxe-close980').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
 d.addEventListener('close',()=>{d.remove();if(opener?.isConnected&&!document.querySelector('dialog[open],.modalcover'))opener.focus({preventScroll:true})},{once:true});
 document.body.append(d);try{bindContent?.(d,follow,current);d.showModal()}catch(error){d.remove();console.warn('LUXE view unavailable',error)}
}
function luxeStoreMap980(){
 const groups=[...document.querySelectorAll('#mainSidebar [data-rebirth-department950]')].map(g=>({name:g.dataset.rebirthDepartment950,links:[...g.querySelectorAll('[data-page]')].filter(b=>nativeAllowed610(b.dataset.page)).map(b=>({key:b.dataset.page,label:b.title||b.textContent.trim()}))})).filter(g=>g.links.length);
 const body='<div class="luxe-map980">'+groups.map((g,i)=>'<section class="luxe-room980" data-room-index980="'+i+'"><h3>'+html(g.name)+'</h3>'+g.links.map(l=>'<button type="button" data-luxe-go980="'+html(l.key)+'"'+(l.key===state.page?' aria-current="page"':'')+'>'+uiIcon(l.key)+'<span>'+html(l.label)+'</span><span aria-hidden="true">↗</span></button>').join('')+'</section>').join('')+'</div>';
 luxeDialog980('Explore your store',body,(d,follow)=>d.querySelectorAll('[data-luxe-go980]').forEach(b=>b.onclick=()=>follow(()=>{if(nativeAllowed610(b.dataset.luxeGo980))nativeNavigate610(b.dataset.luxeGo980)})));
}
function luxeStockMap980(){
 const rows=[...document.querySelectorAll('tr[data-j363-stock]')],host=document.querySelector('#luxeStockMap980'),query=document.querySelector('#j363StockSearch'),filter=document.querySelector('#j363StockFilter');if(!host||!query||!filter)return;
 let offset=0;const pageSize=12;const labels={in:'In stock',low:'Low stock',out:'Out of stock',untracked:'Not recorded'};
 const render=()=>{const visible=rows.filter(r=>!r.hidden);offset=Math.min(offset,Math.max(0,Math.floor((visible.length-1)/pageSize)*pageSize));const shown=visible.slice(offset,offset+pageSize);host.querySelector('[data-luxe-stock-count980]').textContent=visible.length?String(offset+1)+'–'+Math.min(offset+pageSize,visible.length)+' of '+visible.length:'No matching products';const bins=host.querySelector('[data-luxe-stock-bins980]');bins.replaceChildren(...shown.map(r=>{const s=r.dataset.j363Stock==='untracked'?'untracked':luxeStockStatus980(r.dataset.j363Stock);const button=document.createElement('button');button.type='button';button.dataset.stockTone980=s;const label=String(r.dataset.j363Name||'').replace(/&(?:amp|#0*38|#x0*26);/gi,'&');const quantity=s==='untracked'?'—':r.dataset.j363Stock;button.title=label+' · '+labels[s]+' · '+quantity;button.setAttribute('aria-label',button.title+' · View stock record');
 const stage=document.createElement('span');stage.className='stock-photo985';stage.setAttribute('aria-hidden','true');const original=r.querySelector('.operational-photo852 img,.operational-photo852 .photo-empty');if(original){const image=original.cloneNode(true);image.removeAttribute('id');if(image.tagName==='IMG'){image.alt='';image.loading='lazy';image.draggable=false;}stage.append(image)}else{const placeholder=document.createElement('span');placeholder.className='stock-empty985';placeholder.textContent='◇';stage.append(placeholder)}
 const copy=document.createElement('span');copy.className='stock-copy985';const name=document.createElement('span');name.className='stock-name985';name.textContent=label;const info=document.createElement('span');info.className='stock-info985';const amount=document.createElement('strong');amount.textContent=quantity;const status=document.createElement('span');status.className='stock-status985';status.textContent=labels[s];info.append(amount,status);copy.append(name,info);button.append(stage,copy);button.onclick=()=>{if(!r.isConnected)return;host.closest('[data-atelier986]')?.dispatchEvent(new CustomEvent('atelier-select986',{detail:{key:'ledger'}}));r.scrollIntoView({block:'center',behavior:motionAllowed()?'smooth':'auto'});r.querySelector('[data-stock]')?.focus({preventScroll:true})};return button}));host.querySelector('[data-luxe-stock-prev980]').disabled=offset===0;host.querySelector('[data-luxe-stock-next980]').disabled=offset+pageSize>=visible.length;for(const btn of host.querySelectorAll('[data-luxe-stock-filter980]'))btn.setAttribute('aria-pressed',String(btn.dataset.luxeStockFilter980===filter.value))};
 host.querySelector('[data-luxe-stock-prev980]').onclick=()=>{offset=Math.max(0,offset-pageSize);render()};host.querySelector('[data-luxe-stock-next980]').onclick=()=>{offset+=pageSize;render()};
 host.querySelectorAll('[data-luxe-stock-filter980]').forEach(btn=>btn.onclick=()=>{filter.value=btn.dataset.luxeStockFilter980;filter.dispatchEvent(new Event('change',{bubbles:true}))});
 const reset=()=>{offset=0;render()};query.addEventListener('input',reset);filter.addEventListener('change',reset);document.querySelector('#auraStockCategory993')?.addEventListener('change',reset);render();
}
function luxeSalesDay980(day){
 if(!owner()||state.offline||!/^\d{4}-\d{2}-\d{2}$/.test(day))return;
 const rows=state.sales.filter(s=>manilaDay871(s.created_at)===day&&s.total!=null&&Number.isFinite(Number(s.total))&&Number(s.total)>=0);const total=rows.reduce((n,s)=>n+Number(s.total),0);
 luxeDialog980('Sales · '+day,'<div class="luxe-summary980"><small>Gross recorded sales · before refunds</small><strong>'+peso(total)+'</strong><span>'+rows.length+' transactions</span></div>'+(rows.length?rows.map(s=>'<button class="luxe-evidence-row980" type="button" data-luxe-sale980="'+html(s.id)+'"><span><b>'+html(s.transaction_no)+'</b><small>'+html(fmtDate(s.created_at))+' · '+html(s.payment_method)+'</small></span><strong>'+peso(s.total)+'</strong></button>').join(''):'<p>No recorded sales on this day.</p>'),(d,follow)=>d.querySelectorAll('[data-luxe-sale980]').forEach(b=>b.onclick=()=>follow(()=>{if(owner()&&!state.offline&&state.sales.some(s=>s.id===b.dataset.luxeSale980))saleDetails(b.dataset.luxeSale980)})));
}
function luxeSupplier980(id){
 if(!owner()||state.offline)return;const supplier=state.suppliers.find(s=>s.id===id);if(!supplier)return;
 const receipts=state.purchases.filter(x=>x.supplier_id===id&&x.status==='posted').sort((x,y)=>String(y.purchased_on).localeCompare(String(x.purchased_on)));const receiptIds=new Set(receipts.map(x=>x.id));const itemIds=new Set(state.purchaseItems.filter(x=>receiptIds.has(x.purchase_id)).map(x=>x.product_id).filter(Boolean));const products=state.products.filter(x=>itemIds.has(x.id));
 luxeDialog980(supplier.name,'<div class="luxe-summary980"><small>Posted receipts</small><strong>'+receipts.length+'</strong><span>'+products.length+' matched catalog products</span></div><h3>Receipt history</h3>'+ (receipts.map(x=>'<button type="button" class="luxe-evidence-row980" data-luxe-receipt980="'+html(x.id)+'"><span><b>'+html(x.invoice_no||'Receipt')+'</b><small>'+html(fmtDate(x.purchased_on))+'</small></span><strong>'+peso(x.total_cost)+'</strong></button>').join('')||'<p>No posted receipts.</p>')+'<h3>Recorded products</h3><div class="luxe-linked-products980">'+(products.map(x=>'<span>'+html(x.name)+'</span>').join('')||'No matching catalog products.')+'</div>',(d,follow)=>d.querySelectorAll('[data-luxe-receipt980]').forEach(b=>b.onclick=()=>follow(()=>{const purchase=state.purchases.find(x=>x.id===b.dataset.luxeReceipt980&&x.status==='posted');if(owner()&&!state.offline&&purchase&&nativeAllowed610('receipts')){state.selectedPurchase=purchase.id;state.page='receipts';render();focusReceiptReview()}})));
}
function luxeSourceLine980(button){
 const receipt=state.purchases.find(x=>x.id===state.selectedPurchase);if(!owner()||!receipt?.ocr_text||receipt.status!=='draft')return;
 const item=receiptSuggestions(receipt.ocr_text,state.products)[Number(button.dataset.luxeLine980)];if(!item)return;const parts=luxeReceiptEvidence980(receipt.ocr_text,item.rawLine);
 luxeDialog980('Receipt source evidence','<p>OCR text only. Check the original document before posting. No image coordinates are available.</p><pre class="luxe-source980">'+html(parts.before)+(parts.match?'<mark>'+html(parts.match)+'</mark>':'')+html(parts.after)+'</pre>'+(parts.match?'':'<p>Exact OCR line not found; showing the available text.</p>')+(receipt.receipt_path?'<button type="button" class="btn outline" data-luxe-original980>Open original document</button>':''),(d,follow)=>{d.querySelector('[data-luxe-original980]')?.addEventListener('click',()=>follow(()=>document.querySelector('[data-openreceipt="'+CSS.escape(receipt.id)+'"]')?.click()))});
}
function bindLuxe980(){
 document.querySelector('#luxeMap980')?.addEventListener('click',luxeStoreMap980);luxeStockMap980();
 document.querySelectorAll('[data-luxe-day980]').forEach(b=>b.onclick=()=>luxeSalesDay980(b.dataset.luxeDay980));
 document.querySelectorAll('[data-luxe-supplier980]').forEach(b=>b.onclick=()=>luxeSupplier980(b.dataset.luxeSupplier980));
 document.querySelectorAll('[data-luxe-line980]').forEach(b=>b.onclick=()=>luxeSourceLine980(b));
}

function auraDock988(role,mode,allowed){
 const keys=role==='owner'?(mode==='admin'?['admin','lookup','products','gcash','profile']:['dashboard','sales','pricing','gcash','profile']):['lookup','catalog','checkout','gcash','profile'];
 const permitted=new Set(allowed);
 return keys.filter(key=>permitted.has(key));
}

function shell(body){
 const isOwner=owner(),mode=selectedWorkspace(),isAdmin=mode==='admin';
 const reviewCount=pendingStaffEstimates();
 const groups=[['Control desk',['admin','dashboard','smart']],['Shop floor',['lookup','catalog','products','checkout','gcash']],['Stockroom',['inventory','discoveries','pricing']],['Receiving desk',['receipts','suppliers','compare']],['Business office',['sales','transactions','team']]];
 const allowed=pagesFor(state.profile?.role,mode);
 const quickKeys=auraDock988(state.profile?.role,mode,allowed);
 const items=groups.map(([label,keys])=>{const list=keys.filter(key=>allowed.includes(key));return list.length?'<section class="rebirth-department950" data-rebirth-department950="'+html(label)+'" aria-label="'+html(label)+'"><span class="nav-section-label" aria-hidden="true">'+html(label)+'</span>'+list.map(key=>`<button type="button" data-page="${key}" class="nav-link ${state.page===key?'selected':''}" aria-current="${state.page===key?'page':'false'}" title="${html(title[key])}"><span class="nav-symbol">${uiIcon(key)}</span><span class="nav-label">${html(title[key])}</span>${key==='discoveries'&&reviewCount?`<span class="nav-count">${reviewCount}</span>`:''}</button>`).join('')+'</section>':''}).join('');
 const labels={admin:'Admin',dashboard:'Owner',lookup:'Lookup',products:'Products',catalog:'Catalog',gcash:'GCash',checkout:'Cashier',sales:'Sales',pricing:'Prices',profile:'Profile'};
 const mobile=quickKeys.map(key=>`<button type="button" data-page="${key}" class="quick-nav-item ${state.page===key?'selected':''}" aria-current="${state.page===key?'page':'false'}"><span class="quick-nav-icon">${key==='profile'?'<span class="dock-avatar902">'+avatarMarkup()+'</span>':uiIcon(key)}</span><span class="quick-nav-label">${labels[key]}</span></button>`).join('');
 const chapter=chapter850(state.page);const department=groups.find(([,keys])=>keys.includes(state.page))?.[0]||"Account";const rebirthSurface950=({products:'gallery',catalog:'gallery',checkout:'register',lookup:'scanner',gcash:'payment',receipts:'documents',inventory:'ledger',pricing:'ledger',compare:'ledger',suppliers:'directory',team:'directory',discoveries:'review',admin:'overview',dashboard:'overview',sales:'overview',transactions:'ledger',smart:'operations',profile:'account'})[state.page]||'operations';

 return `<div class="shell shell-v3 jhb-ui j311-shell j313-shell j330-shell j361-shell j410-retail premium-ui670 flow-ui700 flow-repair710 immersive-ui750 interactive-ui780 cinematic-ui800 flow-unified810 editorial-ui840 premiere850 reference853 store-world860 rack-world864 native-world866 station-world870 atelier902 studio910 showroom911 rebirth950 signature951 luxe980 aura988 interiors1014 ${j313SidebarCollapsed?'j313-collapsed':''}" data-workspace="${html(mode)}" data-screen="${html(state.page)}" data-rebirth-surface950="${rebirthSurface950}" data-experience951="${signaturePage951(state.page)}" data-signature-department912="${html(department)}" data-scene-tone780="${workspaceTone780(state.page)}" data-chapter-tone850="${chapter[3]}"><a class="jhb-skip-v260 living-skip896" href="#mainContent">Skip to main content</a><aside class="sidebar flow-sidebar700 ${state.mobileNavOpen?'is-open':''}" id="mainSidebar"><div class="brand"><button type="button" class="j361-side-avatar j452-brand-logo" data-page="${html(homeFor(state.profile?.role,mode))}" aria-label="Johairah’s Bakery home"><img src="/icon-192.png" alt="Johairah’s Bakery logo" width="44" height="44"/></button><div><b>Johairah's</b><small>${isOwner?(isAdmin?'Admin workspace':'Owner workspace'):'Staff workspace'}</small></div><button type="button" class="close-sidebar" id="closeMobileMenu" aria-label="Close menu">${uiIcon('close')}</button><button type="button" class="j361-collapse" data-j313-menu aria-label="Toggle sidebar" aria-controls="mainSidebar" aria-expanded="${!j313SidebarCollapsed}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m11 7-5 5 5 5m6-10-5 5 5 5"/></svg></button></div>${isOwner?`<div class="workspace-sidebar-switch">${workspaceSwitch()}</div>`:''}<div class="j361-nav-search"><button type="button" id="j361ExpandSearch" aria-label="Find a page">${uiIcon('lookup')}</button><input id="j361NavQuery" type="search" placeholder="Find a page" autocomplete="off" aria-label="Filter navigation pages"></div><nav class="nav" aria-label="Main navigation">${items}<div class="j361-nav-empty" hidden>No matching pages</div></nav><div class="sidefoot j452-sidefoot"><button type="button" class="side-account902" data-page="profile" aria-label="Open my profile"><span class="side-avatar902">${avatarMarkup()}</span><span><b>${html(state.profile?.full_name|| (isOwner?'Owner account':'Staff account'))}</b><small>${isOwner?'Owner':'Staff'} · My profile</small></span></button><button type="button" class="logoutbtn" title="Sign out" aria-label="Sign out">${uiIcon('logout')}<span>Sign out</span></button></div></aside><button class="sidebar-scrim ${state.mobileNavOpen?'visible':''}" id="closeMenuScrim" aria-label="Close menu"></button><main class="content" id="mainContent" tabindex="-1"><header class="topbar j311-topbar signature-mast951"><div class="j311-title-wrap"><button type="button" id="j313TopMenu" class="j313-menu-toggle" data-j313-menu aria-label="Toggle navigation sidebar" aria-controls="mainSidebar" aria-expanded="${matchMedia('(max-width:820px)').matches?state.mobileNavOpen:!j313SidebarCollapsed}">${sidebarGlyph()}</button><div class="top-title"><span class="signature-department912" aria-hidden="true">${html(department)}</span><h1>${html(title[state.page]||'Johairah\'s')}</h1></div></div><div class="top-actions"><button type="button" id="j450Command" class="j450-command-trigger" aria-label="Store command center" title="Search products and workspaces (Ctrl or Cmd + K)">${uiIcon('lookup')}<span class="rebirth-command-label950">Search the store</span></button>${state.offline?'<span class="role-pill offline-pill">Offline</span>':`<span class="role-pill">${isOwner?(isAdmin?'Admin':'Owner'):'Staff'}</span>`}<button type="button" data-page="profile" class="top-profile${quickKeys.includes('profile')?' aura-dock-profile-duplicate':''}" title="Edit profile" aria-label="Open profile"><span class="top-profile-frame">${avatarMarkup()}</span></button></div></header>${offlineReadinessMarkup()}<div class="j27-page-body j361-workspace signature-work951 luxe-work980" data-scene-kind840="${scenePlan840(state.page).kind}">${body}</div></main><nav class="bottom-nav j361-glass-dock flow-dock700" aria-label="Quick navigation">${mobile}</nav></div><div id="toast" aria-hidden="true"></div>`;
}
const empty=(heading,subtitle)=>`<div class="empty"><b>${html(heading)}</b>${html(subtitle)}</div>`;
// Rebuild once per catalog array revision; update explicitly on realtime in-place changes.
let productIndex598={rows:null,length:-1,map:new Map()},galleryIndex598={rows:null,length:-1,map:new Map()};
function productBy(id){const rows=state.products;if(productIndex598.rows!==rows||productIndex598.length!==rows.length)productIndex598={rows,length:rows.length,map:new Map(rows.map(p=>[p.id,p]))};return productIndex598.map.get(id);}
function invalidateProductIndex598(){productIndex598.rows=null;}
function productHasPhotoView(id,view='front'){return state.productPhotos.some(x=>x.product_id===id&&x.angle===view)}
function stockOf(id){return state.offline?offlineStock(state.stock,offlineSales(),id):state.stock.find(p=>p.product_id===id)?.on_hand||0}
function costOf(id){return Number(state.costs.find(p=>p.product_id===id)?.avg_unit_cost)||0}
function refundedOnSale(id){return state.refunds.filter(r=>r.sale_id===id).reduce((sum,r)=>sum+Number(r.amount),0)}
function financials(){const coverage=financialCostCoverage(state);return {...computeFinancials(state),grossComplete:coverage.complete,costCoverage:coverage}}

function workflowPriorityMarkup(){const rows=workflowPriorities({...state,offline:state.offline});return '<section class="panel jhb-priority-v260"><div class="sectiontop"><h2>Needs attention</h2></div><div class="ops-links">'+rows.map(x=>'<button type="button" class="ops-link" data-page="'+html(x.page)+'"><span class="ops-icon">'+uiIcon(x.page)+'</span><span><b>'+html(x.title)+'</b><small>'+html(x.detail)+'</small></span><span class="ops-arrow" aria-hidden="true">›</span></button>').join('')+'</div></section>'}
function recentStoreActivity(){
 const rows=state.purchases.slice(0,3).map(p=>({kind:'receipts',label:state.suppliers.find(s=>s.id===p.supplier_id)?.name||'Supplier receipt',detail:p.status==='posted'?'Posted receipt':'Draft receipt',date:p.created_at||p.purchased_on,value:peso(p.total_cost)})).concat(state.sales.slice(0,3).map(s=>({kind:'sales',label:'Sale',detail:'Transaction',date:s.created_at,value:peso(s.total)}))).filter(r=>r.date).sort((x,y)=>String(y.date).localeCompare(String(x.date))).slice(0,4);
 return '<section class="panel j330-activity"><div class="sectiontop"><h2>Recent activity</h2></div>'+(rows.length?rows.map(r=>'<button type="button" data-page="'+r.kind+'" class="j330-activity-row"><span class="j330-activity-icon">'+uiIcon(r.kind)+'</span><span><b>'+html(r.label)+'</b><small>'+html(r.detail)+' · '+html(fmtDate(r.date))+'</small></span><strong>'+html(r.value)+'</strong></button>').join(''):empty('No recent activity','Sales and supplier receipts appear here.'))+'</section>';
}
function spatialSalesMarkup(){const days=recordedSalesDays(state.sales),max=Math.max(1,...days.map(d=>d.amount));return '<section class="panel j360-sales"><div class="sectiontop"><h2>Recorded sales · 7 days</h2><button type="button" class="btn outline small" data-page="sales">Report</button></div><small class="muted">Gross recorded sales before refunds · Philippine dates'+(state.offline?' · cached':'')+'</small><div class="j360-chart" role="group" aria-label="Daily sales amounts">'+days.map(d=>'<button type="button" data-j360-chart data-zero="'+String(d.amount===0)+'" aria-pressed="false" data-label="'+html(d.date+' · '+peso(d.amount)+' · '+d.count+' sale(s)')+'" aria-label="'+html(d.date+' '+peso(d.amount))+'"><span class="j360-bar-space"><span style="--bar:'+Math.max(0,Math.round(d.amount/max*100))+'%"></span></span><small>'+html(d.date.slice(5))+'</small></button>').join('')+'</div><p id="j360ChartValue" class="cinematic-chart-value800" role="status">'+html(peso(days.reduce((n,d)=>n+d.amount,0)))+' recorded over 7 days</p><button type="button" id="luxeSalesEvidence980" class="btn outline small" data-luxe-day980="" hidden>Inspect selected day’s transactions ↗</button></section>'}
 function spatialAttentionMarkup(){const active=state.products.filter(p=>p.active!==false&&!p.merged_into),photos=new Set(state.productPhotos.map(p=>p.product_id)),missing=active.filter(p=>!p.image_url&&!photos.has(p.id)&&!locallySavedPhoto(p)?.image_url).length;return '<section class="panel j360-attention"><div class="sectiontop"><h2>Catalog quality</h2></div><div class="j360-brief-rows">'+[['products',missing,'Missing catalog photos']].map(([page,value,label])=>'<button type="button" data-page="'+page+'"><span>'+uiIcon(page)+'</span><b>'+html(label)+'</b><strong>'+html(value)+'</strong></button>').join('')+'</div><small class="muted">Calculated from loaded store records'+(state.offline?' · cached':'')+'</small></section>'}
 // V672–V700: visual presentation only; real counts and prices remain sourced from state.
function flowWelcome700(role,now=new Date()){
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Manila',hour:'2-digit',hourCycle:'h23'}).format(now));
 const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
 const date=new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(now);
 return '<section class="flow-welcome700" aria-label="Workspace welcome"><div class="flow-welcome-copy700"><strong>'+html(greeting+', '+role)+'</strong><time datetime="'+now.toISOString()+'">'+html(date)+'</time></div></section>';
}
function adminDashboard(){
 if(!owner())return lookupPage();
 const n=operationCounts(state);
 const card=(key,label,value,detail)=>'<button type="button" class="card kpi ops-kpi" data-page="'+key+'" data-metric670="'+key+'"><span class="j27-kpi-icon" aria-hidden="true">'+uiIcon(key)+'</span><span class="flow-metric-label710">'+label+'</span><strong>'+value+'</strong>'+(detail?'<small>'+detail+'</small>':'')+'</button>';
 const link=(key,label,detail)=>'<button class="ops-link" type="button" data-page="'+key+'"><span class="ops-icon">'+uiIcon(key)+'</span><span><b>'+label+'</b><small>'+detail+'</small></span><span class="ops-arrow">›</span></button>';
 return '<div class="j311-admin-grid j410-admin-home j458-dashboard premium-dashboard670 flow-dashboard700 signature-command951"><div class="flow-hero700">'+flowWelcome700('Owner')+'<section class="j410-health j458-status" aria-label="System status"><div><span class="j410-health-dot" data-online="'+String(!state.offline&&navigator.onLine)+'"></span><b>'+(!state.offline&&navigator.onLine?'Online':'Offline')+'</b></div><button type="button" data-page="profile">Device &amp; sync</button><button type="button" data-page="smart">AI tools</button><span id="j450LocalHealth" role="status">Checking local readiness…</span></section></div><div class="j311-priorities j458-worklist">'+workflowPriorityMarkup()+recentStoreActivity()+'</div><section class="j311-metrics j458-overview"><div class="j458-section-heading"><h2>Store at a glance</h2></div><div class="cards ops-cards jhb-admin-kpis">'+card('products','Products',n.products,'')+card('discoveries','Reviews',n.reviews,'')+card('receipts','Draft receipts',n.receipts,'')+card('inventory','Low stock',n.low,'Below 5')+'</div></section><section class="j311-command j458-actions"><div class="j311-command-title"><h2>Quick actions</h2></div><div class="j311-launch-grid">'+[['lookup','Lookup'],['gcash','GCash'],['checkout','Cashier'],['receipts','Receipts']].map(([key,label])=>'<button type="button" data-page="'+key+'"><span>'+uiIcon(key)+'</span><b>'+label+'</b></button>').join('')+'</div></section><details class="panel j311-management j458-manage aura-secondary-disclosure"><summary>Management shortcuts</summary><div class="ops-links"><button type="button" class="ops-link" id="luxeMap980">Store map</button>'+link('suppliers','Suppliers','')+link('team','Team & access',n.staff+' active staff')+link('smart','Smart operations','')+'</div></details></div><details class="j311-diagnostics"><summary><span>'+uiIcon('smart')+'<b>AI diagnostics</b><small id="j458GeminiBadge">Not tested</small></span><span aria-hidden="true">⌄</span></summary><div class="j311-diagnostics-body">'+aiHealthMarkup()+'<section class="panel"><div class="sectiontop"><h2>Device diagnostics</h2></div><p id="nativeTiming630">'+html(timingText630())+'</p><a href="/qa-v363.html" target="_blank" rel="noopener noreferrer">Open device test</a></section><section class="panel"><div class="sectiontop"><h2>Gemini connection</h2><span class="tag" id="geminiConnectionState">Checking</span></div><small class="muted">Public product data only. Receipt and GCash data stay local.</small><div class="smart-actions"><button type="button" class="btn outline small" id="geminiCheck">Test connection</button><button type="button" class="btn outline small" id="geminiPhotoReset">Reset photo permission</button><button type="button" class="btn outline small" id="aiStatusCheck">AI engine status</button></div><div id="aiStatusDetails" aria-live="polite"></div></section>'+liveAICheckMarkup()+'<section class="panel"><div class="sectiontop"><h2>Local AI reasoning</h2><span class="tag">Desktop pilot</span></div><label class="checkrow"><input id="localReasoningPreference" type="checkbox" '+(localReasoningEnabled()?'checked':'')+' '+(!localReasoningCapable()?'disabled':'')+'> Enable automatic local product-search reasoning on this device</label><small class="muted">'+(localReasoningCapable()?'Requires a large first model download and available GPU memory. No inference fees.':'Requires a supported desktop with WebGPU and at least 8 GB reported memory.')+'</small></section></div></details>';
}
function operationsAttention(){const n=stockAttention(state.products,state.stock);const top=[...n.out,...n.low].slice(0,5);return '<section class="panel jhb-attention"><div class="sectiontop"><h2>Stock attention</h2><button class="btn outline small" data-page="inventory">Inventory</button></div><div class="jhb-health-grid"><div><b>'+n.out.length+'</b><small>Out of stock</small></div><div><b>'+n.low.length+'</b><small>Low stock</small></div><div><b>'+n.untracked.length+'</b><small>Not recorded</small></div></div>'+top.map(p=>'<p>'+html(p.name)+' · '+html(stockOf(p.id))+' '+html(p.unit||'units')+'</p>').join('')+'</section>'}
function premiumBriefMarkup(){if(!owner())return '';const v=dailyBrief({...state,reviewCount:operationCounts(state).reviews});return '<section class="panel j450-brief"><div class="sectiontop"><div><h2>Today at the store</h2><small>'+ (state.offline?'Saved records':'Philippine dates')+'</small></div><button type="button" data-page="smart" class="btn outline small">Insights</button></div><div class="j450-brief-grid">'+[['Sales less refunds',state.offline?'Unavailable':peso(v.sales-v.refunds),state.offline?'Reconnect for financial history':'Recorded sales less today’s refunds'],['Stock attention',v.out+v.low,v.unknown+' untracked'],['Draft receipts',state.offline?'—':v.drafts,'Awaiting review'],['Product reviews',state.offline?'—':v.review,'Owner approval']].map(([l,n,t])=>'<article><small>'+html(l)+'</small><strong>'+html(n)+'</strong><span>'+html(t)+'</span></article>').join('')+'</div><div class="j450-brief-foot"><span>'+(state.offline?'Offline sales history unavailable':v.transactions+' recorded sales')+'</span><span>Posted purchases '+(state.offline?'—':peso(v.postedPurchases))+'</span></div></section>'}
function premiumStoreAnswer(query){if(!owner())return null;const q=query.trim(),health895=commandHealth895(q,{offline:state.offline,products:state.products,stock:state.stock,purchases:state.purchases,money:peso});if(health895)return health895;const answer873=commandAnswer873(q,{products:state.products,purchases:state.purchases,offline:state.offline,money:peso});if(answer873)return answer873;if(/\b(?:restock|reorder|replenish)\b/i.test(q)){if(state.offline)return 'Reconnect for recorded sales history and restock forecasts.';const rows=demandForecast({products:state.products,stock:state.stock,sales:state.sales,lines:state.saleItems,refundItems:state.refundItems}).filter(x=>x.reorder>0).slice(0,4);return rows.length?'Suggested restock from recorded history: '+rows.map(x=>x.product.name+' +'+x.reorder).join(' · ')+' (estimates only)':'No supported restock estimate from loaded history.'}const price=q.match(/^(?:suggest price for|price recommendation for|margin for)\s+(.+)$/i);if(price){const term=price[1].toLowerCase(),matches=state.products.filter(p=>p.active!==false&&!p.merged_into&&p.name.toLowerCase().includes(term));if(matches.length!==1)return 'Use the exact product name and package size for a cost-based recommendation.';const p=matches[0],cost=costOf(p.id),suggested=priceAtMargin(cost);return suggested==null?'No recorded positive cost available.':p.name+' · Recorded average cost '+peso(cost)+' · Suggested 25% gross-margin price '+peso(suggested)+' · Owner approval required.'}return null}
let lastPremiumResume=0;
document.addEventListener('visibilitychange',()=>{if(!canResumeSync({online:navigator.onLine,offline:state.offline,busy:state.busy,scanning:state.scanning,visible:!document.hidden,page:state.page,modal:Boolean(document.querySelector('dialog[open],.modalcover')),hasAccount:Boolean(state.user?.id&&state.profile),last:lastPremiumResume}))return;lastPremiumResume=Date.now();void syncOfflineSales().catch(()=>{});void syncQueuedReceipts().catch(()=>{});void syncOfflineEstimates().catch(()=>{})});
function bindPremiumWorkspace(){installPremiumAppearance();const uid=state.user?.id;if(!uid||!state.profile)return;const workspace=selectedWorkspace(),allowed=pagesFor(state.profile.role,workspace);rememberPage(uid,workspace,state.page,allowed);const health=$('#j450LocalHealth');if(health)void Promise.all([localReadiness({build:document.querySelector('meta[name="app-build"]')?.content}),probeRetailHost({online:!state.offline&&navigator.onLine})]).then(([v,host])=>{if(health.isConnected&&state.user?.id===uid){health.title='App host: '+host+' · Offline shell: '+v.shell+' · Storage: '+v.quota;health.textContent=state.offline?'Saved data':'Device: '+(v.shell==='cached'?'ready':'check sync')}});const open=()=>{const current=()=>state.user?.id===uid&&selectedWorkspace()===workspace&&Boolean(state.profile)&&!state.busy&&!state.scanning;const entries=[...document.querySelectorAll('#mainSidebar .nav [data-page]')].filter(x=>allowed.includes(x.dataset.page)).map(x=>({key:x.dataset.page,label:x.title||x.textContent.trim(),aliases:({inventory:'stock restock',gcash:'payment receipts claims',products:'catalog products',lookup:'scan search',smart:'assistant forecast pricing',sales:'revenue profit transactions'})[x.dataset.page]||''}));openCommandCenter({entries,recent:recentPages(uid,workspace,allowed),products:state.products,records:owner()&&!state.offline?[...(allowed.includes('suppliers')?state.suppliers.map(s=>({kind:'supplier',id:s.id,label:s.name,detail:'Supplier'})):[]),...(allowed.includes('sales')?state.sales.map(s=>({kind:'sale',id:s.id,label:s.transaction_no,detail:'Sale · '+s.payment_method})):[])]:[],chooseRecord:r=>{if(!current()||!owner()||state.offline)return;if(r.kind==='supplier'&&allowed.includes('suppliers')){setTimeout(()=>{if(current())luxeSupplier980(r.id)},0)}else if(r.kind==='sale'&&allowed.includes('sales')&&state.sales.some(s=>s.id===r.id))saleDetails(r.id)},canOpen:current,choosePage:key=>{if(current()&&allowed.includes(key))document.querySelector('#mainSidebar [data-page="'+key+'"]')?.click()},chooseProduct:id=>{if(!current())return;const p=productBy(id);if(!p||p.active===false||p.merged_into)return;state.lookup=p;state.referenceIndex=null;state.aiReference=null;state.staffEstimate=null;state.activeProductPhoto=null;showPriceDialog()},answer:owner()?premiumStoreAnswer:null,brief:owner()?()=>{const v=dailyBrief({...state,reviewCount:operationCounts(state).reviews});return (state.offline?'Saved records: ':'')+v.out+' out of stock, '+v.low+' low, '+v.unknown+' untracked, '+v.drafts+' draft receipts. '+(state.offline?'Financial history unavailable offline.':'Recorded sales less refunds today '+peso(v.sales-v.refunds))}:null})};$('#j450Command')?.addEventListener('click',open);document.onkeydownPremium=open}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open],.modalcover')&&state.profile){e.preventDefault();document.onkeydownPremium?.()}});
function ownerDashboard(){
 if(!owner())return lookupPage();
 const f=financials();
 const kpi=(label,value,detail)=>'<div class="card kpi"><span>'+label+'</span><strong>'+value+'</strong><small>'+detail+'</small></div>';
 const link=(key,label,detail)=>'<button type="button" class="ops-link" data-page="'+key+'"><span class="ops-icon">'+uiIcon(key)+'</span><span><b>'+label+'</b><small>'+detail+'</small></span><span class="ops-arrow">›</span></button>';
 return '<div class="j557-owner-stack flow-owner700 signature-finance951">'+flowWelcome700('Owner')+'<div class="j311-owner-grid j410-owner-home"><section class="j311-finance-hero"><span>Net sales</span><strong>'+peso(f.revenue)+'</strong><small>After refunds</small><button type="button" data-page="sales">Sales report <span aria-hidden="true">↗</span></button></section><div class="cards owner-financial-cards">'+kpi('Gross profit',f.grossComplete===false?'—':peso(f.gross),f.grossComplete===false?'Cost evidence incomplete':'Before expenses')+kpi('Inventory value',peso(f.stockValue),'Average cost')+kpi('Refunds',peso(f.refunded),'Recorded refunds')+'</div></div>'+premiumBriefMarkup()+'<div class="j311-owner-secondary">'+operationsAttention()+gcashOverviewMarkup()+'</div>'+spatialSalesMarkup()+recentStoreActivity()+'<details class="panel aura-secondary-disclosure"><summary>Business shortcuts</summary><div class="ops-links">'+link('sales','Sales & profit','Financial reports and transaction totals')+link('pricing','Selling prices','Review and approve prices')+link('gcash','GCash overview','Status, history and fee settings')+'</div></details></div>';
}

function dashboard(){const f=financials();const spent=state.purchases.filter(p=>p.status==='posted').reduce((s,p)=>s+Number(p.total_cost),0);const low=state.stock.filter(s=>s.on_hand<5).length;let recent=state.sales.slice(0,7);let top=state.saleItems.reduce((a,l)=>{a[l.product_id]=(a[l.product_id]||0)+l.quantity;return a},{});let leaders=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5);let max=Math.max(1,...leaders.map(x=>x[1]));return `<div class="cards premium-owner-metrics670"><div class="card kpi"><span>Net sales revenue</span><strong>${peso(f.revenue)}</strong><small>After ${peso(f.refunded)} refunds</small></div><div class="card kpi"><span>Gross profit</span><strong class="green">${f.grossComplete===false?'—':peso(f.gross)}</strong><small>${f.grossComplete===false?'Cost evidence incomplete':'Before operating expenses'}</small></div><div class="card kpi"><span>Inventory value</span><strong>${peso(f.stockValue)}</strong><small>Moving-average cost</small></div><div class="card kpi"><span>Low-stock products</span><strong>${low}</strong><small>Fewer than five units</small></div></div><div class="grid2 premium-owner-grid670"><section class="panel"><div class="sectiontop"><h2>Recent sales</h2><button class="btn outline small" data-page="sales">View all</button></div>${recent.length?`<div class="table-wrap"><table><thead><tr><th>Transaction</th><th>Time</th><th class="right">Total</th></tr></thead><tbody>${recent.map(x=>`<tr><td><b>${html(x.transaction_no)}</b></td><td>${fmtDate(x.created_at)}</td><td class="right"><b>${peso(Number(x.total)-refundedOnSale(x.id))}</b></td></tr>`).join('')}</tbody></table></div>`:empty('No sales yet','Completed checkouts will appear here.')}</section><section class="panel"><div class="sectiontop"><h2>Quick insights</h2><span class="tag">All time</span></div><div class="stack"><div class="subtle">📦 <b>${f.items}</b> pieces on hand</div><button type="button" class="btn outline small" data-page="discoveries">${pendingStaffEstimates()} products to review</button><div class="subtle">🧾 <b>${state.purchases.filter(p=>p.status==='draft').length}</b> receipts awaiting review</div><div class="subtle">💳 <b>${peso(spent)}</b> purchase spending posted</div></div><div class="divider"></div><h3 style="font-size:16px;margin-bottom:12px">Best sellers</h3>${leaders.length?leaders.map(([id,n])=>`<div style="margin-bottom:14px"><div class="sectiontop" style="margin-bottom:0;font-size:12px"><b>${html(productBy(id)?.name||'Product')}</b><span>${n} sold</span></div><div class="bar"><div style="width:${100*n/max}%"></div></div></div>`).join(''):empty('No product trends','Record sales to see your best sellers.')}</section></div>`}

function reconciliationMarkup(){const pairs=reconciliationPairs(state.products);if(!pairs.length)return '';return '<details class="catalog-media-status" id="catalogReconcile"><summary>'+pairs.length+' product identity review(s)</summary><div class="jhb-reconcile-list">'+pairs.slice(0,20).map(({a,b,reason,mergeable})=>{const [keep,drop]=selectMergeOrder(a,b);return '<div class="subtle"><strong>'+html(a.name)+' / '+html(b.name)+'</strong><small>'+html((a.pack_size||'Size unknown')+' · '+(b.pack_size||'Size unknown')+' · '+reason)+'</small><div class="smart-actions"><button type="button" class="btn outline small" data-reconcile-ai="'+html(a.id)+'" data-other="'+html(b.id)+'">Check with Gemini</button><button type="button" class="btn outline small" data-editproduct="'+html(a.id)+'">Review first</button><button type="button" class="btn outline small" data-editproduct="'+html(b.id)+'">Review second</button>'+(mergeable?'<button type="button" class="btn small" data-reconcile-merge="'+html(keep.id)+'" data-other="'+html(drop.id)+'">Merge verified pair</button>':'')+'</div><small data-reconcile-result role="status"></small></div>'}).join('')+'</div></details>'}
const ownerCatalogLayout='gallery';
function ownerCategoryChips(products){const names=[...new Set(products.map(categoryOf))].sort((a,b)=>a.localeCompare(b));return '<div class="jhb-owner-chips" role="group" aria-label="Product categories">'+['All',...names].map(c=>'<button type="button" class="category-chip '+(state.ownerCatalogCategory===c?'selected':'')+'" data-owner-category="'+html(c)+'" aria-pressed="'+(state.ownerCatalogCategory===c)+'">'+html(c)+'</button>').join('')+'</div>'}
function catalogActionIcon(back=false){return back?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>'}
function productsPage(){const activeProducts=state.products.filter(p=>p.active!==false&&!p.merged_into);return `<section class="panel catalog-owner-page j311-catalog j332-gallery premium-catalog670 flow-catalog700"><div id="productform" hidden><form id="addProduct" class="subtle"><h3 style="margin-bottom:10px">New product</h3><div class="formgrid"><div class="field"><label>Product name</label><input name="name" required placeholder="Great Taste White Twin Pack"/></div><div class="field"><label>SKU (unique)</label><input name="sku" required placeholder="GT-WHITE-50"/></div><div class="field"><label>Barcode (optional)</label><input name="barcode" placeholder="Scan or enter barcode"/></div><div class="field"><label>Brand (optional)</label><input name="brand" maxlength="100" placeholder="Product brand"/></div><div class="field"><label>Category</label><select name="category">${categoryOptions()}</select></div><div class="field"><label>Approved price (₱)</label><input name="price" type="number" min="0" step="0.01" value="0" required/></div><div class="field"><label>Pack size / weight</label><input name="pack_size" maxlength="50" placeholder="60g, 1L, 10 pcs"/></div><div class="field"><label>Product description</label><input name="description" maxlength="400" placeholder="Optional"/></div><div class="field"><label>Stock unit</label><select name="unit"><option value="piece">Piece</option><option value="pack">Pack</option><option value="loaf">Loaf</option><option value="kg">Kilogram</option></select></div><div class="field"><label>Other search names (optional)</label><input name="aliases" placeholder="Great Taste White, GT White"/></div><div class="field"><label>Product image URL (https, optional)</label><input name="image_url" type="url" placeholder="https://..."/></div></div><button type="submit" class="btn">Save product</button></form><div class="divider"></div></div><div class="catalog-toolbar j311-catalog-toolbar j330-catalog-tools j332-tools"><div class="j332-search-row"><div class="j311-search-field native-search650">${uiIcon('lookup')}<input type="search" class="searchinput" id="filterProducts" placeholder="Search products" value="${html(state.search)}" aria-label="Search by name, SKU or barcode"/><button type="button" class="native-clear650" data-clear-search650="filterProducts" aria-label="Clear product search" hidden>${uiIcon('close')}</button></div><button type="button" class="j332-icon-button" id="toggleArchivedProducts" aria-label="${state.ownerCatalogArchivedOnly?'Return to active products':'View archived products'}" title="${state.ownerCatalogArchivedOnly?'Return to active products':'View archived products'}" aria-pressed="${state.ownerCatalogArchivedOnly}">${catalogActionIcon(state.ownerCatalogArchivedOnly)}</button><button type="button" class="j332-icon-button j332-add" id="toggleProduct" aria-label="Add product" title="Add product" aria-controls="productform" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><div class="j332-category-row"><select id="ownerCatalogCategory" aria-label="Category filter"><option value="All">All categories</option>${[...new Set(activeProducts.map(categoryOf))].sort((a,b)=>a.localeCompare(b)).map(c=>`<option value="${html(c)}" ${state.ownerCatalogCategory===c?'selected':''}>${html(c)} (${activeProducts.filter(p=>categoryOf(p)===c).length})</option>`).join('')}</select></div></div><div class="j458-catalog-summary" ${state.ownerCatalogArchivedOnly?'hidden':''}><span><b>${activeProducts.length}</b> active products</span><button type="button" id="j458RepairPhotos" ${state.offline?'disabled':''}>${uiIcon('refresh')} Force background removal</button><button type="button" id="jhbReviewPhotosV578">Review photos</button><small id="j458RepairStatus" role="status" aria-live="polite" hidden></small></div><div id="j332ArchivedLabel" class="j332-archive-label" ${state.ownerCatalogArchivedOnly?'':'hidden'}>Archived products</div><div id="productsTable">${productTable()}</div></section>`}
function catalogDisplayName(name){const s=String(name||'').replace(/&(?:amp|#0*38|#x0*26);/gi,'&').trim().replace(/\bMafram\b/gi,'Mafran');return s===s.toUpperCase()||s===s.toLowerCase()?s.toLowerCase().replace(/\b[a-z]/g,m=>m.toUpperCase()):s;}
function catalogPackDisplay(p){const raw=String(p.pack_size||p.unit||'').trim();if(/^\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?$/.test(raw))return 'Check size';return raw.replace(/(\d)\s*(?:pcs?|pieces?)\b/gi,'$1 pcs').replace(/(\d)\s*(ml|kg|g|l)\b/gi,(_,n,u)=>n+' '+({ml:'ml',kg:'kg',g:'g',l:'L'}[u.toLowerCase()])).replace(/\s+/g,' ');}
function catalogPackNeedsReview(p){if(photoIdentityNote981(p))return true;if(photoMismatch600(p,basePhotoUrl(p.image_url)))return true;const m=markedRepair(p,basePhotoUrl(p.image_url));return recordedPackConflict(p,canonicalPack)||Boolean(m?.reviewed595&&m.status==='source-mismatch'&&/\b(?:size|pack|recorded|40g|25g|91g)\b/i.test(m.issue));}
function catalogTile(p,mode){return mode==='owner'?`<article class="owner-product-tile j311-product"><button type="button" class="j311-product-open j458-tile" data-editproduct="${html(p.id)}" aria-label="Manage ${html(p.name)}"><span class="owner-product-photo j311-product-visual j332-depth">${photo(p,'small')}</span><span class="j311-product-copy"><strong title="${html(p.name)}">${html(catalogDisplayName(p.name))}</strong><small>${html(catalogPackDisplay(p))}${catalogPackNeedsReview(p)&&catalogPackDisplay(p)!=='Check size'?' · Check size':''}</small><b>${peso(p.selling_price)}</b></span></button></article>`:`<button type="button" class="staff-product-tile j458-tile" data-catalog-product="${html(p.id)}" aria-label="${html(p.name)}, ${peso(p.selling_price)}"><span class="store-product-visual j332-depth" aria-hidden="true">${photo(p,'small')}</span><span class="staff-product-copy"><strong>${html(catalogDisplayName(p.name))}</strong><small>${html(catalogPackDisplay(p))}${catalogPackNeedsReview(p)&&catalogPackDisplay(p)!=='Check size'?' · Check size':''}</small><b class="store-price-tag">${peso(p.selling_price)}</b></span></button>`}
function referenceTheater853(slides,mode){
 const lineup=chooseArc853(slides);if(!lineup.length)return '';
 const first=lineup[0],p=first.product;
 return '<section class="theater853" data-theater853 data-tone="'+first.tone+'" data-focus853="0" aria-label="Product theater"><div class="theater-top853"><span>JOHAIRAH’S / THE STORE</span><span data-arc-count853>01 / '+String(lineup.length).padStart(2,'0')+'</span></div><div class="theater-type853" aria-hidden="true">GOOD<br>FINDS.</div><div class="theater-arc853" data-arc-zone853>'+lineup.map(({product,category,tone},i)=>{const d=arcPose853(i,0,lineup.length);return '<button type="button" class="arc-card853" data-arc-card853="'+i+'" data-arc-id853="'+html(product.id)+'" data-arc-tone853="'+html(tone)+'" data-arc-name853="'+html(catalogDisplayName(product.name))+'" data-arc-category853="'+html(category)+'" data-arc-price853="'+html(peso(product.selling_price))+'" aria-label="Select '+html(product.name)+'" aria-pressed="'+String(i===0)+'" style="--arc-x853:'+d.x+'%;--arc-y853:'+d.y+'%;--arc-scale853:'+d.scale+';--arc-roll853:'+d.roll+'deg;z-index:'+d.depth+'"><span class="arc-photo853">'+photo(product,'showcase-image810')+'</span></button>'}).join('')+'</div><div class="theater-caption853"><div><small data-arc-category853>'+html(first.category)+'</small><h2 data-arc-name853>'+html(catalogDisplayName(p.name))+'</h2><strong data-arc-price853>'+peso(p.selling_price)+'</strong></div><button type="button" data-arc-open853="'+html(p.id)+'" aria-label="View '+html(p.name)+'">View product <span aria-hidden="true">↗</span></button></div><label class="arc-ruler853"><span>SWIPE OR DRAG TO EXPLORE</span><input type="range" data-arc-range853 min="0" max="'+(lineup.length-1)+'" value="0" step="1" aria-label="Select a featured product"></label></section>'+
 '<section class="story-scene853"><div><span class="story-kicker853">01 / EVERYDAY ESSENTIALS</span><h2>Small finds.<br>Big smiles.</h2><p>Explore the real products in your store. Every approved price is just a tap away.</p><button type="button" data-page="lookup">Find a product ↗</button></div><div class="story-photo853" aria-hidden="true">'+photo(p,'hero')+'</div></section>'+
 '<section class="spin-scene853"><div class="spin-art853"><span class="spin-ring853" aria-hidden="true"></span>'+photo(p,'hero')+'</div><div class="spin-copy853"><span class="story-kicker853">02 / A CLOSER LOOK</span><h2>Meet the<br>details.</h2><p>'+html(catalogDisplayName(p.name))+' · '+html(p.pack_size||p.unit||'')+'</p><label>Product perspective <output data-spin-out853>0°</output><input type="range" data-spin853 min="-60" max="60" value="0" aria-label="Tilt product photograph"></label><small>Photographic depth preview · not an unseen back view.</small></div></section>';
}
function referenceFinale853(){
 return '<section class="store-finale853"><div class="finale-banner853"><span class="story-kicker853">03 / YOUR STORE, YOUR WAY</span><h2>Build your<br>basket.</h2><p>Choose approved products, check quantities and record your sale.</p><button type="button" data-page="checkout">Open cashier ↗</button></div><div class="finale-qa853"><h2>Good to know.</h2><details><summary>Where do prices come from?</summary><p>Selling prices are approved by the Owner. Online references do not set the final store price.</p></details><details><summary>Can I find a product by barcode?</summary><p>Use the product lookup scanner or enter the barcode to find a matching approved catalog item.</p></details><details><summary>How do I record a sale?</summary><p>Open the cashier, add products, check quantities and confirm the payment before completing the sale.</p></details></div></section>';
}
function editorialCatalog863(groups,mode,query){
 if(String(query||'').trim())return '';
 const slides=immersiveSlides750(groups,p=>{
  const chosen=selectedApprovedPhoto(p);
  return Boolean(chosen.url&&catalogVerifiedForDisplay(p,chosen.url,Boolean(chosen.id))&&strictCatalogVisual(p,chosen.url,chosen.backup||'',Boolean(chosen.id)));
 });
 if(!slides.length)return '';
 const action=mode==='owner'?'data-immersive-product750':'data-catalog-product';
 return '<section class="immersive-stage750 editorial-gallery863" data-immersive-stage750 data-spotlight800="0" data-tone="'+slides[0].tone+'" aria-label="Browse selected catalog products">'+
 slides.map((slide,i)=>'<div class="immersive-slide750" data-showcase-swipe810 tabindex="0" role="group" aria-label="Swipe or use left and right arrow keys to browse" data-immersive-slide750 data-tone="'+slide.tone+'" data-category="'+html(slide.category)+'" '+(i?'hidden':'')+'><div class="immersive-editorial750"><span>FROM THE CATALOG</span><h2>'+html(slide.category)+'</h2><small>Explore approved products</small></div><div class="immersive-products750" data-count="'+slide.products.length+'">'+slide.products.map((p,j)=>'<button type="button" class="immersive-pack750" data-position="'+j+'" '+action+'="'+html(p.id)+'" aria-label="'+html(p.name)+', '+html(peso(p.selling_price))+'"><span class="immersive-photo750">'+photo(p,'showcase-image810')+'</span><span class="immersive-name750">'+html(catalogDisplayName(p.name))+'</span><strong>'+peso(p.selling_price)+'</strong></button>').join('')+'</div></div>').join('')+
 (slides.length>1?'<div class="scene-categories780" role="group" aria-label="Showcase categories">'+slides.map((s,i)=>'<button type="button" data-immersive-index780="'+i+'" aria-pressed="'+String(i===0)+'">'+html(s.category)+'</button>').join('')+'</div><div class="immersive-controls750"><span data-immersive-count750>1 / '+slides.length+'</span><span>Swipe to explore</span></div>':'')+'<div class="spotlight-toolbar800"><button type="button" data-spotlight-toggle800 aria-pressed="false">Spotlight</button><div class="spotlight-controls800" hidden><select data-spotlight-picker810 aria-label="Choose spotlight product"></select><span data-spotlight-count800 role="status"></span></div></div><span class="sr-only" role="status" data-immersive-live750></span></section>';
}
function immersiveCatalog750(groups,mode,query){
 const editorial=editorialCatalog863(groups,mode,query);if(editorial)return editorial;
 if(String(query||'').trim())return '';
 const rows=[],seen=new Set();for(const g of groups||[])for(const p of g.products||[]){if(!p?.id||p.active===false||p.merged_into||seen.has(p.id))continue;seen.add(p.id);rows.push({id:p.id,name:catalogDisplayName(p.name),category:g.category,tone:immersiveTone750(g.category),price:peso(p.selling_price),size:catalogPackDisplay(p),photo:photo(p,'showcase-image810')})}
 if(!rows.length)return '';
 return '<section class="store-stage860" data-store-stage860 data-mode860="'+html(mode)+'" data-tone="'+html(rows[0].tone)+'" data-store-rows860="'+html(JSON.stringify(rows))+'" aria-label="Interactive product gallery"><div class="store-stage-head860"><span>JOHAIRAH’S / PRODUCTS</span><span data-store-count860>1 / '+rows.length+'</span></div><div class="store-stage-word860" aria-hidden="true">'+html(rows[0].category)+'</div><div class="store-stage-arc860" data-store-arc860 tabindex="0" aria-label="Swipe products or use arrow keys"></div><div class="store-stage-caption860"><div><small data-store-category860>'+html(rows[0].category)+'</small><h2 data-store-name860>'+html(rows[0].name)+'</h2><strong data-store-price860>'+html(rows[0].price)+'</strong><small data-store-size860 hidden></small></div><button type="button" data-store-inspect860>Inspect ↗</button></div><div class="store-stage-detail860" hidden><button type="button" data-store-back860>← Browse</button><button type="button" data-arc-open853="'+html(rows[0].id)+'">View product</button>'+ (mode==='owner'?'<button type="button" data-store-manage860>Manage</button>':'')+'</div><span class="store-stage-hint860">Swipe to browse · Tap to inspect</span></section>';
}
function legacyCatalog853(groups,mode,query){
 if(String(query||'').trim())return '';
 const slides=immersiveSlides750(groups,p=>{
  const chosen=selectedApprovedPhoto(p);
  return Boolean(chosen.url&&catalogVerifiedForDisplay(p,chosen.url,Boolean(chosen.id))&&strictCatalogVisual(p,chosen.url,chosen.backup||'',Boolean(chosen.id)));
 },{complete:true});
 if(!slides.length)return '';
 const action=mode==='owner'?'data-immersive-product750':'data-catalog-product';
 return referenceTheater853(slides,mode)+'<section class="immersive-stage750" data-immersive-stage750 data-spotlight800="0" data-tone="'+slides[0].tone+'" aria-label="Browse selected catalog products">'+
 slides.map((slide,i)=>'<div class="immersive-slide750" data-showcase-swipe810 tabindex="0" role="group" aria-label="Swipe or use left and right arrow keys to browse" data-immersive-slide750 data-tone="'+slide.tone+'" data-category="'+html(slide.category)+'" data-reel-part852="'+slide.part+'" data-reel-parts852="'+slide.parts+'" '+(i?'hidden':'')+'><div class="immersive-editorial750"><span>03 / THE PRODUCT RACK</span><h2>'+html(slide.category)+'</h2><small>Explore approved products · '+slide.part+' / '+slide.parts+'</small></div><div class="immersive-products750" data-count="'+slide.products.length+'">'+slide.products.map((p,j)=>'<button type="button" class="immersive-pack750" data-position="'+j+'" '+action+'="'+html(p.id)+'" aria-label="'+html(p.name)+', '+html(peso(p.selling_price))+'"><span class="immersive-photo750">'+photo(p,'showcase-image810')+'</span><span class="immersive-name750">'+html(catalogDisplayName(p.name))+'</span><strong>'+peso(p.selling_price)+'</strong></button>').join('')+'</div></div>').join('')+
 (slides.length>1?'<div class="scene-categories780" role="group" aria-label="Showcase categories">'+slides.map((s,i)=>'<button type="button" data-immersive-index780="'+i+'" aria-pressed="'+String(i===0)+'">'+html(s.category)+(s.parts>1?' '+s.part+'/'+s.parts:'')+'</button>').join('')+'</div><div class="immersive-controls750"><span data-immersive-count750>1 / '+slides.length+'</span><span>Swipe to explore</span></div><div class="reel-control850"><label for="reel850">Explore the product reel</label><input id="reel850" data-reel850 type="range" min="0" max="'+(slides.length-1)+'" step="1" value="0" aria-label="Choose product group"><output data-reel-label850></output></div>':'')+'<div class="spotlight-toolbar800"><button type="button" data-spotlight-toggle800 aria-pressed="false">Spotlight</button><div class="spotlight-controls800" hidden><select data-spotlight-picker810 aria-label="Choose spotlight product"></select><input data-product-reel852 type="range" min="0" max="0" value="0" step="1" aria-label="Scrub through spotlight products"><span data-spotlight-count800 role="status"></span></div></div><span class="sr-only" role="status" data-immersive-live750></span></section>';
}
function catalogViews865(count){
 return '<nav class="catalog-views865" aria-label="Catalog experiences">'+[['shop','Shop'],['bundle','Bundle']].map(([id,label])=>'<button type="button" data-view865="'+id+'" aria-pressed="'+String(id==='shop')+'">'+label+'</button>').join('')+'</nav>';
}
function catalogExtras865(){
 return '<section class="catalog-scene865 bundle-scene865" data-panel865="bundle" hidden><header><h2>Build a bundle</h2></header><div class="bundle-layout865"><div class="bundle-picker865"><label class="bundle-search869"><span>Find a product</span><input type="search" data-bundle-search869 placeholder="Search name or category" autocomplete="off"></label><details class="signature-bundle-direct912"><summary>Choose by name</summary><div class="bundle-select865"><select data-bundle-picker865 aria-label="Choose a product for your basket"></select><button type="button" data-bundle-add865 aria-label="Select chosen product">Select</button></div></details><div class="bundle-choices865" data-bundle-choices865></div><div class="shop-pager865"><button type="button" data-bundle-prev865 aria-label="Previous products">‹</button><span data-bundle-page865></span><button type="button" data-bundle-next865 aria-label="Next products">›</button></div></div><div class="bundle-result865"><header class="bundle-tray-title869"><strong data-bundle-heading874>Three-item preview</strong></header><label class="bundle-cap874">Basket size<select data-bundle-size874 aria-label="Number of items in preview basket"><option value="2">2 items</option><option value="3" selected>3 items</option><option value="4">4 items</option><option value="5">5 items</option><option value="6">6 items</option></select></label><div class="bundle-slots864" data-bundle-tray874 aria-label="Preview basket slots">'+[0,1,2].map(i=>'<button type="button" data-bundle-slot864="'+i+'" disabled aria-label="Empty slot '+(i+1)+'">0'+(i+1)+'</button>').join('')+'</div><div class="bundle-summary864"><span data-bundle-count864 aria-live="polite">0 / 3 selected</span><strong data-bundle-total864>'+peso(0)+'</strong><small data-bundle-note874 aria-live="polite"></small><div class="living-actions880"><button type="button" data-bundle-save880>Keep preview</button><button type="button" data-bundle-restore880>Restore preview</button><button type="button" data-bundle-reset865>Clear basket</button></div><small data-bundle-status880 role="status"></small><small>Price preview only · no sale recorded</small></div></div></div></section>';
}
function categoryShelves866(rows){
 const groups=new Map();for(const [i,r] of rows.entries()){if(!groups.has(r.category))groups.set(r.category,[]);groups.get(r.category).push({r,i})}
 return '<div class="catalog-shelves866" data-shelves866><header class="shelves-title866"><div><h2>Shop by category</h2></div></header><nav class="minimal-categories925" aria-label="Browse product categories">'+[...groups.entries()].map(([category,items],i)=>'<button type="button" data-category-jump925="'+i+'" data-tone="'+html(items[0].r.tone)+'" data-aisle984="'+html(category.toLowerCase())+'" aria-pressed="false" aria-label="Browse '+html(category)+'"><span class="minimal-category-photo925 rebirth-aisle-photos950" aria-hidden="true">'+items.slice(0,2).map(({i})=>'<span class="rebirth-aisle-photo950" data-shelf-photo866="'+i+'"></span>').join('')+'</span><span><strong>'+html(category)+'</strong><small>'+items.length+' products</small></span></button>').join('')+'</nav>'+[...groups.entries()].map(([category,items],i)=>'<section class="category-shelf866 lane903" data-category-shelf866="'+i+'" data-aisle984="'+html(category.toLowerCase())+'" data-tone="'+html(items[0].r.tone)+'" aria-label="'+html(category)+'"><header><div class="lane-heading911"><span class="lane-number911" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><h3>'+html(category)+'</h3></div><small>'+items.length+' products</small>'+(items.length>1?'<button type="button" class="compare-link869" data-compare-category869="'+i+'" aria-label="Compare '+html(category)+' products">Compare ↗</button>':'')+'</header><div class="lane-stage911 rebirth-shelf950"><span class="lane-watermark911" aria-hidden="true">'+html(category)+'</span><div class="shelf-track866" data-shelf-track866 tabindex="0" role="region" aria-label="'+html(category)+' products">'+items.map(({r,i})=>'<button type="button" class="shelf-product866" data-inspect-choice865="'+i+'" aria-label="'+html(r.name+', '+r.price)+'"><span class="shelf-photo866" data-shelf-photo866="'+i+'"></span><span class="lane-copy903"><span class="shelf-name866">'+html(r.name)+'</span><small>'+html(r.size)+'</small><strong>'+html(r.price)+'</strong></span></button>').join('')+'</div></div><div class="lane-progress911"><span data-lane-position911>01 / '+String(items.length).padStart(2,'0')+'</span><span class="lane-meter911" aria-hidden="true"><i></i></span></div></section>').join('')+'</div>';
}
function lineupMarkup867(rows){
 return '<section class="catalog-scene865 lineup867" data-panel865="lineup" hidden><header><button type="button" class="compare-back869" data-view865="shop">‹ Back to Shop</button><h2 data-compare-title904>Compare products</h2><p>Pin up to three products. Compare approved prices and package sizes; different sizes are not a like-for-like value comparison.</p></header><div class="luxe-compare-tools980"><label>Image zoom <input type="range" min="100" max="160" step="10" value="100" data-luxe-zoom980 aria-label="Zoom all comparison images"></label><output data-luxe-zoom-value980>100%</output></div><div class="compare-stage904" data-compare-stage904 role="region" aria-label="Pinned products"></div><p class="compare-status904" data-compare-status904 role="status"></p><div class="lineup-track867" data-lineup-track867 tabindex="0" role="region" aria-label="Swipe to compare products"></div></section>';
}
function rackMarkup864(groups,mode,query=''){
 const rows=[],seen=new Set();for(const g of groups||[])for(const p of g.products||[]){if(!p?.id||p.active===false||p.merged_into||seen.has(p.id))continue;seen.add(p.id);rows.push({id:p.id,name:catalogDisplayName(p.name),category:g.category,tone:immersiveTone750(g.category),price:peso(p.selling_price),size:catalogPackDisplay(p),cents:Math.round(Number(p.selling_price||0)*100)})}
 if(!rows.length)return empty('No matching products','Choose a different category or search.');
 const first=rows[0],cashier=mode==='checkout',count=String(rows.length).padStart(2,'0');
 return '<section class="rack864 rack-stable984" data-rack864="'+html(mode)+'" data-rows864="'+html(JSON.stringify(rows))+'" data-tone="'+html(first.tone)+'" aria-label="'+(cashier?'Cashier product rack':'Interactive product rack')+'" data-view865-active="'+(cashier?'rack':'shop')+'">'+(!cashier?catalogViews865(rows.length):'')+'<div class="rack-main865 rebirth-stage950" data-main865><div class="rack-head864"><div><h2>'+(query?'Search results':cashier?'Choose products':'Featured products')+'</h2></div><span class="rack-count864" data-rack-index864>01 / '+count+'</span></div><div class="rack-zone864" data-rack-zone864 tabindex="0" role="group" aria-label="Swipe, drag, or use arrow keys to browse products"><span class="rack-word864" data-rack-word864 aria-hidden="true">'+html(first.category)+'</span><div class="rack-beam864" aria-hidden="true"></div><div class="rack-items864" data-rack-items864></div></div><div class="rack-caption864"><div><small data-rack-category864>'+html(first.category)+'</small><h3 data-rack-name864>'+html(first.name)+'</h3><span data-rack-size864>'+html(first.size)+'</span><strong data-rack-price864>'+html(first.price)+'</strong></div><div class="rack-actions864"><button type="button" data-rack-open864 aria-label="View product details" title="View product details">'+uiIcon('lookup')+'<span>Details</span></button>'+(cashier?'<button type="button" data-rack-add864 aria-label="Add focused product to cart" title="Add to cart">'+uiIcon('checkout')+'<span>Add to cart</span></button>':'')+'</div></div>'+(cashier?'<small class="rack-hint864">Swipe or drag · Tap to inspect</small>':'<div class="rack-ruler864 rack-scrub911"><label for="rackRange911">Browse rack</label><input id="rackRange911" type="range" data-rack-range864 min="0" max="'+(rows.length-1)+'" value="0" aria-label="Browse products in the featured rack"><small class="rack-hint864">Swipe or drag · Tap to inspect</small></div>')+'</div>'+(!cashier?categoryShelves866(rows)+lineupMarkup867(rows)+catalogExtras865():'')+'</section>';
}
let rackPhotoFrame864=0;const basketDraft880=createBasketDraft880();
function bindCurrentRack864(){
 bindRack864(document,{draft880:{save:(ids,capacity)=>basketDraft880.save(state.user?.id,ids,capacity),read:rows=>basketDraft880.read(state.user?.id,rows),has:()=>basketDraft880.has(state.user?.id),durable:()=>basketDraft880.durable(state.user?.id)},photo:id=>{const p=productBy(id);return p?photo(p,'showcase-image810'):''},money:peso,motion:motionAllowed,open:(id,button,mode)=>{const p=productBy(id);if(!p||p.active===false||p.merged_into)return;state.lookup=p;state.activeProductPhoto=null;state.referenceIndex=null;state.aiReference=null;state.staffEstimate=null;showPriceDialog(button);},add:(id,button)=>{if(state.page!=='checkout')return;const before=state.cart.reduce((s,x)=>s+x.qty,0);cartAdd(id);if(state.cart.reduce((s,x)=>s+x.qty,0)>before)cartFlight860(button,document.querySelector('#cartDock860')?.getBoundingClientRect().width?document.querySelector('#cartDock860'):document.querySelector('#cartPanel860'),cashierMotion872)},onPhotos:()=>{if(!rackPhotoFrame864)rackPhotoFrame864=requestAnimationFrame(()=>{rackPhotoFrame864=0;observeCatalogPhotos()})}});
}

function productTable(){
 if(nativeCatalogLoading617&&!state.products.length)return nativeCatalogSkeleton617();
 const products=state.products.filter(p=>p.active!==false);
 if(state.ownerCatalogArchivedOnly){
  const q=state.search.toLowerCase().trim();
  const archived=state.products.filter(p=>p.active===false&&!p.archive_hidden_at&&
   (state.ownerCatalogCategory==='All'||categoryOf(p)===state.ownerCatalogCategory)&&
   (!q||[p.name,p.sku,p.barcode,p.pack_size,...(p.aliases||[])].join(' ').toLowerCase().includes(q)))
   .sort((a,b)=>String(a.name).localeCompare(String(b.name,undefined,{numeric:true,sensitivity:'base'})));
  if(!archived.length)return empty('No archived products','Deleted products appear here and can be restored.');
  return '<div class="archived-product-list">'+archived.map(p=>'<button type="button" class="archived-product-row j313-archived-row" data-editproduct="'+html(p.id)+'" aria-label="Manage '+html(p.name)+'">'+photo(p,'small')+
    '<span class="archived-product-copy"><strong>'+html(p.name)+'</strong><small>'+html(p.pack_size||p.unit)+' · '+html(p.sku)+'</small>'+(p.merged_into?'<small>Merged into '+html(productBy(p.merged_into)?.name||'catalog product')+'</small>':'')+'</span><span aria-hidden="true">›</span></button>').join('')+'</div>';
 }
 const groups=groupCatalog(products,state.search,state.ownerCatalogCategory);
 if(!groups.length)return empty('No matching products','Choose a different category or search.');
 return rackMarkup864(groups,'owner',state.search);
}

// Previous rack/grid renderers are retained for compatibility with legacy layout fixtures; not used by live browsing.
function legacyOwnerRails864(groups){
 const shown=railProducts(groups);
 return `${immersiveCatalog750(groups,"owner",state.search)}<div class="catalog-owner-groups compact-owner-catalog jhb-catalog-${ownerCatalogLayout}">${shown.map(g=>`<section class="catalog-owner-group" data-immersive-tone750="${immersiveTone750(g.category)}"><div class="catalog-rail-heading"><h3>${html(g.category)} <small>${g.products.length} products</small></h3></div><div class="owner-product-grid catalog-rail-expanded" ${state.search.trim()?'':'data-scene-shelf840 tabindex="0"'} data-catalog-full="1" data-v366-grid role="region" aria-label="${html(g.category)} products" data-catalog-rail="owner:${html(g.category)}">${virtualChunks(g.shown,"owner",html)}</div></section>`).join('')}</div>`;
}
function legacyStaffRails864(groups){
 const showing=railProducts(groups);
 const results=showing.map(g=>`<section class="staff-category-group" data-immersive-tone750="${immersiveTone750(g.category)}"><div class="staff-category-heading catalog-rail-heading"><h3>${html(g.category)} <small>${g.products.length} items</small></h3></div><div class="staff-product-grid catalog-rail-expanded" ${state.staffCatalogSearch.trim()?'':'data-scene-shelf840 tabindex="0"'} data-catalog-full="1" data-v366-grid role="region" aria-label="${html(g.category)} products" data-catalog-rail="staff:${html(g.category)}">${virtualChunks(g.visible,"staff",html)}</div></section>`).join('');
 return immersiveCatalog750(groups,'staff',state.staffCatalogSearch)+results;
}

function catalogPage(){
 const all=bestCatalogDisplay(state.products).filter(p=>p.active!==false);
 const counts=new Map();
 for(const p of all){const cat=categoryOf(p);counts.set(cat,(counts.get(cat)||0)+1)}
 const names=[...counts.keys()].sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:'base'}));
 const select=`<select id="staffCategoryPicker" class="catalog-category-picker" aria-label="Choose product category"><option value="All" ${state.staffCatalogCategory==='All'?'selected':''}>All categories (${all.length})</option>${names.map(c=>`<option value="${html(c)}" ${state.staffCatalogCategory===c?'selected':''}>${html(c)} (${counts.get(c)})</option>`).join('')}</select>`;
 return `<section class="panel staff-catalog-page catalog-studio-compact j311-catalog j332-gallery premium-catalog670 flow-catalog700"><div class="staff-catalog-controls j330-catalog-tools"><div class="catalog-search-box native-search650">${uiIcon('lookup')}<input type="search" id="staffCatalogSearch" class="searchinput" maxlength="90" autocomplete="off" placeholder="Name or barcode" aria-label="Search approved catalog" value="${html(state.staffCatalogSearch)}"/><button type="button" class="native-clear650" data-clear-search650="staffCatalogSearch" aria-label="Clear catalog search" hidden>${uiIcon('close')}</button></div>${select}</div><div id="staffCatalogResults" class="staff-catalog-results" aria-label="Approved products">${staffCatalogResults()}</div><div id="staffCatalogSuggestions" aria-live="polite">${staffCatalogSuggestions()}</div></section>`;
}
function staffCatalogResults(groups=groupCatalog(state.products,state.staffCatalogSearch,state.staffCatalogCategory)){
 if(nativeCatalogLoading617&&!state.products.length)return nativeCatalogSkeleton617();
 if(!groups.length)return empty('No matching products','Try a different product name or category.');
 
 return rackMarkup864(groups,'staff',state.staffCatalogSearch);
}

document.addEventListener('click',e=>{const arc=e.target.closest('[data-arc-open853]');if(arc){const p=productBy(arc.dataset.arcOpen853);if(!p||p.active===false||p.merged_into)return;void enrichApprovedProduct(p);state.lookup=p;state.activeProductPhoto=null;state.referenceIndex=null;state.staffEstimate=null;showPriceDialog(arc);return;}const b=e.target.closest('[data-catalog-product]');if(!b)return;const product=productBy(b.dataset.catalogProduct);void enrichApprovedProduct(product);state.lookup=product;state.referenceIndex=null;state.activeProductPhoto=null;showPriceDialog(b)});

function atelierNav986(group,entries){return '<nav class="atelier-nav986" aria-label="'+html(group)+'">'+entries.map(([key,label,count],i)=>'<button type="button" data-atelier-choice986="'+html(key)+'" aria-pressed="'+String(i===0)+'"><span>'+html(label)+'</span>'+(count==null?'':'<small>'+html(count)+'</small>')+'</button>').join('')+'</nav>'}
function atelierOverview986(kind,total,label,items){
 const sum=items.reduce((n,r)=>n+Math.max(0,Number(r[1])||0),0);
 return '<section class="atelier-overview986" data-atelier-overview986="'+html(kind)+'" aria-label="'+html(label)+' overview"><div class="atelier-hero-copy986"><small>'+html(label)+'</small><strong>'+html(total)+'</strong></div><div class="atelier-hero-info986">'+(kind==='stock'&&sum>0?'<div class="atelier-stock-bar986" aria-hidden="true">'+items.map(([name,value,tone])=>'<i data-tone986="'+html(tone)+'" style="flex:'+Math.max(0,Number(value)||0)+'"></i>').join('')+'</div>':'')+'<div class="atelier-facts986">'+items.map(([name,value,tone])=>'<div data-tone986="'+html(tone||'neutral')+'"><span>'+html(name)+'</span><b>'+html(value)+'</b></div>').join('')+'</div></div></section>';
}
function selectAtelier986(root,key){
 if(!root)return false;const choices=[...root.querySelectorAll(':scope > .atelier-nav986 [data-atelier-choice986],:scope > .op382-stock-ledger > .atelier-nav986 [data-atelier-choice986]')];if(!choices.some(b=>b.dataset.atelierChoice986===key))return false;
 root.dataset.atelierActive986=key;for(const b of choices)b.setAttribute('aria-pressed',String(b.dataset.atelierChoice986===key));
 for(const panel of root.querySelectorAll('[data-atelier-pane986]'))panel.hidden=panel.dataset.atelierPane986!==key;
 return true;
}
function bindAtelier986(){
 for(const root of document.querySelectorAll('[data-atelier986]')){
 const group=root.dataset.atelier986,uid=state.user?.id||'',memory=state.atelierView986;
 const initial=memory?.uid===uid&&memory.group===group?memory.key:root.querySelector('[data-atelier-choice986]')?.dataset.atelierChoice986;
 const choose=key=>{if(selectAtelier986(root,key)){state.atelierView986={uid,group,key};}};
 choose(initial);root.querySelectorAll('[data-atelier-choice986]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.atelierChoice986)));
 root.addEventListener('atelier-select986',e=>choose(e.detail?.key));
 }
}

function operationMetrics(rows){return `<div class="op382-metrics metric-ribbon985" data-signature-metrics951 data-metric-count985="${rows.length}" aria-label="Overview">${rows.map(([label,value,tone=''])=>`<article class="op382-metric ${html(tone)}"><small>${html(label)}</small><strong>${html(value)}</strong></article>`).join('')}</div>`}
function suppliersPage(){const summary=supplierSummary(state.suppliers,state.purchases);return `<div class="op382-workspace op382-supplier signature-directory951" data-atelier986="suppliers">${atelierOverview986('supplier',state.suppliers.length,'Supplier network',[['Contacts',summary.contacts],['Active purchasing',summary.by.size]])}${atelierNav986('Supplier workspace',[['directory','Directory',state.suppliers.length],['create','New supplier',null]])}<section class="panel op382-directory" data-atelier-pane986="directory"><div class="sectiontop"><h2>Supplier directory</h2></div>${state.suppliers.length?`<div class="j363-supplier-directory"><input id="j363SupplierSearch" type="search" placeholder="Find supplier" aria-label="Search suppliers"><div class="j363-directory-grid">${state.suppliers.map(s=>`<article class="j363-supplier-card op382-supplier-card company-front860" data-j363-supplier="${html(s.name+' '+(s.phone||''))}"><span class="j363-supplier-icon">${uiIcon('suppliers')}</span><div class="supplier-identity986"><b>${html(s.name)}</b><small>${html(s.phone||'No contact number')}</small><small>${summary.by.get(s.id)?.latest?'Last purchase · '+fmtDate(summary.by.get(s.id).latest):'No posted purchases'}</small></div><button type="button" class="btn outline small luxe-supplier-link980" data-luxe-supplier980="${html(s.id)}" aria-label="${html('Purchase history for '+s.name)}"><strong>${summary.by.get(s.id)?.count||0}</strong><small>Receipts ↗</small></button></article>`).join('')}</div><p id="j363SupplierCount" role="status"></p></div>`:empty('No suppliers','Create the first supplier.')}</section><section class="panel op382-add-supplier" data-atelier-pane986="create"><div class="sectiontop"><h2>New supplier</h2></div><form id="addSupplier"><div class="field"><label>Supplier name</label><input name="name" required/></div><div class="field"><label>Phone (optional)</label><input name="phone"/></div><div class="field"><label>Notes</label><textarea name="notes"></textarea></div><button class="btn">Add supplier</button></form></section></div>`}
function supplierUnitEvidence(product){
 const evidence=postedUnitEvidence(product.id,state.purchases,state.purchaseItems,state.suppliers);
 const current=costOf(product.id);
 const comparison=costComparison(evidence,current);
 const baseline=current>0?current:evidence.weightedUnitCost;
 const latest=evidence.latest;
 const hasReceipts=evidence.count>0;
 return {evidence,comparison,current,baseline,latest,hasReceipts};
}
function supplierCostDetails(product){
 const info=supplierUnitEvidence(product),e=info.evidence;
 if(!info.hasReceipts)return '<span class="supplier-cost-missing">No posted receipt</span>';
 const all=e.history.slice(0,6);
 return `<details class="supplier-cost-details"><summary>${peso(e.latest.unitCost)} <small>Latest supplier · Compare</small></summary>
  <div class="supplier-cost-breakdown">
   <div><span>Latest supplier</span><b>${html(e.latest.supplier)}</b><span>${html(e.latest.date)} · ${peso(e.latest.unitCost)}/piece</span></div>
   <div><span>Receipt-weighted</span><b>${peso(e.weightedUnitCost)}/piece</b><span>${e.totalUnits} pieces from ${e.count} posted line${e.count===1?'':'s'}</span></div>
   <div><span>Lowest recorded</span><b>${peso(e.lowest.unitCost)}/piece</b><span>${html(e.lowest.supplier)}</span></div>
   <div><span>Highest recorded</span><b>${peso(e.highest.unitCost)}/piece</b><span>${html(e.highest.supplier)}</span></div>
   ${info.current>0&&info.comparison.status==='compare'?
    `<p class="supplier-cost-note">Inventory average ${peso(info.current)} · ${info.comparison.percent>0?'+':''}${info.comparison.percent}% against recorded receipt-weighted cost</p>`:''}
   <div class="supplier-cost-history">${all.map(x=>`<div><span>${html(x.date)} · ${html(x.supplier)}</span><b>${peso(x.unitCost)}/pc</b></div>`).join('')}</div>
   <button type="button" class="btn outline small" data-cost-receipt="${html(e.latest.purchaseId)}">Open matching receipt</button>
   <p class="supplier-cost-note">Calculated from verified posted receipt quantities and line totals. OCR is only a suggestion until reviewed.</p>
  </div></details>`;
}
function receiptOcrSuggestions(receipt){
 if(!receipt?.ocr_text||receipt.status!=='draft')return '';
 const candidates=receiptSuggestions(receipt.ocr_text,state.products);
 const arithmetic=receiptArithmeticHints(receipt.ocr_text);
 if(!candidates.length&&!arithmetic.length)return '<p class="receipt-ocr-empty">Receipt text is unclear. Check the original image and enter the costs manually.</p><div id="geminiReceiptMatches" aria-live="polite"></div>';
 return `<section class="receipt-ai-suggestions"><div class="sectiontop"><h3>Receipt scan assistance</h3><span class="tag">Review required</span></div>
 ${candidates.map((item,index)=>`<div class="receipt-ai-row"><div class="receipt-ai-text"><strong>${html(item.productName)}</strong>
 <small>${html(item.rawLine)}</small>
 <small>${item.canPrefill?`${item.quantity} receipt units · ${peso(item.lineCost)} total · confirm packaging`:'Quantity, packaging or cost unclear · clarify below'}</small></div>
 <div class="luxe-evidence-actions980"><button type="button" class="btn outline small" data-luxe-line980="${index}">Source text</button><button type="button" class="btn outline small" data-ocr-suggest="${index}">Use in draft</button></div></div>`).join('')}
 ${arithmetic.length?`<details class="receipt-ai-arithmetic"><summary>Unmatched price calculations · ${arithmetic.length}</summary>
 ${arithmetic.map((item,index)=>`<div class="receipt-ai-row"><div class="receipt-ai-text"><strong>${item.quantity} × ${peso(item.unitPrice)} = ${peso(item.suggestedTotal)}</strong>
 <small>${html(item.rawLine)}</small><small>Product unconfirmed · OCR arithmetic only</small></div>
 <button type="button" class="btn outline small" data-ocr-math="${index}">Use figures</button></div>`).join('')}</details>`:''}
 <div id="geminiReceiptMatches" aria-live="polite"></div><p class="receipt-cost-note">Compare the original receipt. Verify product, sellable pieces and actual paid total. Nothing is added to stock until you approve and post.</p></section>`;
}
function pricingMobileCard(p){
 const info=supplierUnitEvidence(p);
 const cost=info.hasReceipts?info.baseline:null,price=Number(p.selling_price);
 const margin=cost>0&&price>0?((price-cost)/price*100).toFixed(1)+'%':'—';
 return `<article class="pricing-mobile-card" data-op-entry="${html([p.name,p.brand,p.pack_size].filter(Boolean).join(' '))}" data-op-id="${html(p.id)}"><div class="operational-identity852"><span class="operational-photo852">${photo(p,'small')}</span><h3>${html(p.name)}</h3></div>
 <div class="pricing-mobile-metrics"><div><small>Latest supplier / piece</small>${supplierCostDetails(p)}</div>
 <div><small>Approved price</small><strong>${peso(price)}</strong></div></div>
 <div class="pricing-mobile-bottom"><span>Estimated margin: <b>${margin}</b></span>
 <button type="button" class="btn outline small" data-editprice="${p.id}">Set price</button></div></article>`;
}
function pricingPage(){const shown=bestCatalogDisplay(state.products);return `<div class="op382-workspace op382-pricing signature-price951" data-op-workspace>${operationMetrics([['Products',shown.length],['With cost evidence',shown.filter(p=>supplierUnitEvidence(p).hasReceipts).length],['Price changes',state.priceHistory.length]])}<section class="panel owner-pricing-page tag-desk860"><div class="sectiontop"><h2>Approved prices</h2></div>
 <div class="op382-filter"><input type="search" data-op-query placeholder="Find product or brand" aria-label="Search approved prices"><span role="status" data-op-count></span></div><p class="pricing-cost-guidance">Supplier cost = posted receipt line total ÷ verified sellable pieces. Compare the latest and receipt-weighted costs before setting a selling price.</p>
 ${state.purchases.some(p=>p.status==='draft')?`<div class="pricing-draft-warning">${state.purchases.filter(p=>p.status==='draft').length} supplier receipt draft(s) awaiting verification. Costs appear after receipt items are checked and posted. <button type="button" data-review-receipts>Review receipts</button></div>`:'' }
 ${shown.length?`<div class="table-wrap pricing-desktop-table"><table><thead><tr><th>Product</th><th>Latest supplier cost / piece</th><th class="right">Approved price</th><th class="right">Estimated gross profit / piece</th><th class="right">Margin</th><th>Action</th></tr></thead><tbody>
 ${shown.map(p=>{let info=supplierUnitEvidence(p),c=info.hasReceipts?info.baseline:null,price=Number(p.selling_price);return `<tr data-op-entry="${html([p.name,p.brand,p.pack_size].filter(Boolean).join(' '))}" data-op-id="${html(p.id)}"><td><b>${html(p.name)}</b></td>
 <td>${supplierCostDetails(p)}</td><td class="right"><b>${peso(price)}</b></td>
 <td class="right">${c>0?peso(price-c):'—'}</td>
 <td class="right">${c>0&&price>0?(((price-c)/price)*100).toFixed(1)+'%':'—'}</td>
 <td><button class="btn outline small" data-editprice="${p.id}">Set price</button></td></tr>`}).join('')}</tbody></table></div>
 <div class="pricing-mobile-cards">${shown.map(pricingMobileCard).join('')}</div>`:empty('No products','Create products in the product catalog.')}</section>
 <section class="panel" style="margin-top:18px"><h2>Recent price adjustments</h2><div class="table-wrap"><table><thead><tr><th>Product</th><th>Previous</th><th>New</th><th>Date</th></tr></thead>
 <tbody>${state.priceHistory.slice(0,20).map(h=>`<tr><td>${html(productBy(h.product_id)?.name||'Product')}</td><td>${h.old_price===null?'Initial':peso(h.old_price)}</td><td><b>${peso(h.new_price)}</b></td><td>${fmtDate(h.changed_at)}</td></tr>`).join('')}</tbody></table></div></section></div>`}
function restockRows885(){return restockEvidence885(restockPlan880(demandForecast({products:state.products,stock:state.stock,sales:state.sales,lines:state.saleItems,refundItems:state.refundItems})),supplierGroups884(state.products,state.purchases,state.purchaseItems,state.suppliers).groups)}
function restockEvidence880(){if(!owner()||state.offline)return '';const plan=restockRows885();return '<details class="panel living-restock880"><summary>Evidence-based restock plan</summary><p class="muted">30-day net unit sales, seven-day lead time and recorded stock. Suggestions only; no purchase or stock update.</p>'+(plan.length?'<div class="living-restock-list880">'+plan.map(r=>'<article><div><b>'+html(r.name)+'</b><small>'+html(r.confidence)+' evidence · '+html(r.available)+' on hand'+(r.cover===null?'':' · '+html(r.cover)+' days cover')+'</small></div><strong>+'+html(r.reorder)+'</strong><div class="restock-source885"><small>'+(r.supplier?html(r.supplier)+' · '+html(r.receiptDate)+' · '+(r.estimatedCents===null?'Cost unavailable':peso(r.estimatedCents/100)+' estimated'):'No posted supplier cost')+'</small>'+(r.purchaseId?'<button type="button" class="btn outline small" data-cost-receipt="'+html(r.purchaseId)+'">Receipt</button>':'')+'</div></article>').join('')+'</div><button type="button" id="exportRestock885" class="btn outline">Download purchase plan</button>':'<p>Not enough recorded evidence for a positive restock suggestion.</p>')+'</details>'}
function bindRestock885(){const button=$('#exportRestock885');if(!button||!owner()||state.offline)return;const uid=state.user?.id;button.onclick=()=>{if(!button.isConnected||!owner()||state.offline||state.user?.id!==uid)return;const v=restockExport885(restockRows885(),manilaDay871(Date.now()));if(!v.rows.length)return warn('No supported restock suggestions.');const u=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='purchase-plan-'+v.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}}
function inventoryPage(){const insights=stockInsights({products:state.products,stock:state.stock,sales:state.sales,lines:state.saleItems});const restock=insights.filter(r=>r.suggested>0).sort((a,b)=>b.suggested-a.suggested).slice(0,8);const popular=insights.filter(r=>r.units>0).slice(0,5);const recorded=id=>state.stock.some(s=>s.product_id===id&&s.on_hand!==null&&s.on_hand!==''&&Number.isFinite(Number(s.on_hand))&&Number(s.on_hand)>=0)?stockOf(id):null;const totals=stockSummary(state.products,recorded);return `<div class="op382-workspace op382-inventory signature-stock951" data-atelier986="stock">${atelierOverview986('stock',totals.total,'Active products',[['In stock',totals.healthy,'in'],['Low',totals.low,'low'],['Out',totals.out,'out'],['Untracked',totals.untracked||0,'untracked']])}<section class="panel op382-stock-ledger stockroom860">${atelierNav986('Inventory view',[['shelf','Visual shelf',null],['ledger','Stock ledger',null]])}<div class="j363-stock-controls"><input id="j363StockSearch" type="search" aria-label="Search inventory" placeholder="Search inventory"><select id="auraStockCategory993" aria-label="Inventory category"><option value="">All categories</option>${[...new Set(state.products.filter(p=>p.active!==false&&!p.merged_into).map(categoryOf))].sort((a,b)=>a.localeCompare(b)).map(c=>`<option value="${html(c)}">${html(c)}</option>`).join('')}</select><select id="j363StockFilter" aria-label="Stock status"><option value="all">All stock</option><option value="untracked">Not recorded</option><option value="low">Low stock</option><option value="out">Out of stock</option><option value="in">In stock</option></select></div><div id="j363StockCount" role="status"></div><section id="luxeStockMap980" class="luxe-stock980 stock-shelf985" aria-label="Interactive stockroom shelves"><div class="luxe-subhead980"><h3>Stockroom shelves</h3><small data-luxe-stock-count980 role="status"></small></div><div class="luxe-stock-legend980" role="group" aria-label="Filter stockroom"><button type="button" data-luxe-stock-filter980="all" aria-pressed="true">All</button><button type="button" data-luxe-stock-filter980="in" aria-pressed="false">In stock</button><button type="button" data-luxe-stock-filter980="low" aria-pressed="false">Low</button><button type="button" data-luxe-stock-filter980="out" aria-pressed="false">Out</button><button type="button" data-luxe-stock-filter980="untracked" aria-pressed="false">Untracked</button></div><div class="luxe-stock-bins980" data-luxe-stock-bins980 data-atelier-pane986="shelf"></div><div class="luxe-stock-pager980" data-atelier-pane986="shelf"><button type="button" data-luxe-stock-prev980>Previous</button><button type="button" data-luxe-stock-next980>Next</button></div></section><div class="notice">Stock changes only through posted receipts, completed sales or Owner adjustments.</div>${restockEvidence880()}<details class="panel op382-restock"><summary>Restocking &amp; trends</summary><p class="muted">14-day gross unit sales · 7-day stock target · suggestions only.</p><div class="grid2"><div><h3>Suggested replenishment</h3>${restock.map(r=>`<p>${html(r.name)} · <b>${r.suggested}</b> more</p>`).join('')||'No recorded low-stock products.'}</div><div><h3>Fast-moving products</h3>${popular.map(r=>`<p>${html(r.name)} · ${r.units} sold</p>`).join('')||'No recorded sales.'}</div></div></details>${state.products.length?`<div class="table-wrap op382-stock-table" data-atelier-pane986="ledger"><table><thead><tr><th>Product</th><th class="right">On hand</th><th>Stock level</th><th class="right">Valuation</th><th>Action</th></tr></thead><tbody>${state.products.filter(p=>p.active!==false&&!p.merged_into).map(p=>{let n=recorded(p.id);return `<tr data-j363-stock="${n===null?'untracked':n}" data-j363-name="${html(catalogDisplayName(p.name))}" data-aura-category993="${html(categoryOf(p))}"><td data-label="Product"><div class="operational-identity852"><span class="operational-photo852">${photo(p,'small')}</span><b>${html(catalogDisplayName(p.name))}</b></div></td><td class="right" data-label="On hand">${n===null?'—':n+' '+html(p.unit)+'(s)'}</td><td data-label="Status"><span class="tag ${n===null||n<5?'warn':'ok'}">${n===null?'Not recorded':n===0?'Out of stock':n<5?'Low stock':'In stock'}</span></td><td class="right" data-label="Value">${n===null?'—':peso(n*costOf(p.id))}</td><td data-label="Action"><button class="btn outline small" data-stock="${p.id}">Adjust</button></td></tr>`}).join('')}</tbody></table></div>`:empty('No inventory','Add products and post receipts.')}</section></div>`}
function packagingWorksheet(){return `<details class="smart-packaging-panel" id="smartPackagingPanel" open>
 <summary>✦ Automatic packaging conversion</summary>
 <p class="smart-pack-guide">Enter just the receipt quantity and outer package. Verified package sizes will fill automatically.</p>
 <div class="smart-pack-quick">
 <label>Receipt quantity<input name="outer_qty" type="number" min="1" step="1" placeholder="10"></label>
 <label>Outer package<select name="outer_name"><option value="case">Case</option><option value="box">Box</option><option value="carton">Carton</option><option value="tray">Tray</option><option value="sack">Sack</option><option value="ream">Ream</option><option value="pack">Pack</option><option value="piece">Piece</option><option value="bottle">Bottle</option></select></label>
 </div>
 <output class="smart-pack-result" id="smartPackResult" aria-live="polite">Choose a product and enter the receipt count.</output>
 <small class="smart-pack-evidence" id="smartPackEvidence" aria-live="polite">Checking verified supplier packaging.</small>
 <details class="smart-pack-clarification" id="smartPackClarification">
 <summary>Clarify missing information</summary>
 <div class="smart-pack-fields">
 <label>Inside each outer<input name="per_outer" type="number" min="1" step="1" placeholder="e.g. 12"></label>
 <label>Inner package<select name="inner_name"><option value="bottle">Bottle</option><option value="pack">Pack</option><option value="tie">Tie</option><option value="ream">Ream</option><option value="sachet">Sachet</option><option value="piece">Piece</option></select></label>
 <label>Sellable units per inner<input name="per_inner" type="number" min="1" step="1" value="1"></label>
 <label>Sellable unit<select name="unit_name"><option value="piece">Piece</option><option value="bottle">Bottle</option><option value="pack">Pack</option><option value="sachet">Sachet</option><option value="ream">Ream</option></select></label>
 <label>Receipt price applies to<select name="price_basis"><option value="line">Whole line</option><option value="outer">Each outer</option><option value="inner">Each inner</option><option value="unit">Each sellable unit</option></select></label>
 <label>Receipt amount (₱)<input name="quoted_cost" type="number" min="0.01" step="0.01" placeholder="Supplier cost"></label>
 </div>
 <label class="smart-pack-confirm"><input name="confirm_pack" type="checkbox"> I verified this package and price</label>
 <button type="button" class="btn outline small" id="applyPackConversion">Confirm conversion</button>
 </details></details>`;}
function previousVerifiedPackaging(productId){
 const candidates=state.purchaseItems.filter(x=>x.product_id===productId&&
  state.purchases.some(p=>p.id===x.purchase_id&&p.status==='posted')&&
  x.packaging_detail?.confirmed===true);
 return candidates.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0]?.packaging_detail||null;
}
function packagingPreview(form){
 const get=name=>form.elements.namedItem(name)?.value||'';
 const basis=get('price_basis'),rate=Number(get('quoted_cost')),qty=Number(get('outer_qty')),
   perOuter=Number(get('per_outer')),perInner=Number(get('per_inner'));
 const units=qty*perOuter*perInner;
 const lineCost=basis==='outer'?rate*qty:
  basis==='inner'?rate*qty*perOuter:
  basis==='unit'?rate*units:rate;
 return packagingMath({outerQty:get('outer_qty'),outerName:get('outer_name'),
  perOuter:get('per_outer'),innerName:get('inner_name'),perInner:get('per_inner'),
  unitName:get('unit_name'),lineCost});
}
async function geminiCatalogReview(){const host=$('#geminiCatalogReview'),uid=state.user?.id,epoch=authRefreshVersion;if(!host||!uid||state.offline||!navigator.onLine)return;const current=()=>host.isConnected&&state.page==='smart'&&state.user?.id===uid&&authRefreshVersion===epoch&&owner();const rows=state.products.filter(p=>p.active!==false&&!p.merged_into&&!p.category_manual&&(!p.category||['Other','General','Uncategorized'].includes(p.category))).map(p=>({p,label:publicLabel([p.brand,p.name,p.pack_size].filter(Boolean).join(' '))})).filter(x=>x.label).slice(0,3);if(!rows.length)return;for(const {p,label} of rows){if(!current())return;const data=await geminiTask(db,uid,{task:'category',label},current);if(!current())return;if(!data||data.status!=='ok')break;const category=data.result?.category;if(!CATEGORY_ORDER.includes(category)||category==='Other')continue;const row=document.createElement('div');row.className='smart-row';const text=document.createElement('span');text.textContent=p.name+' · Suggested: '+category;const b=document.createElement('button');b.type='button';b.className='btn outline small';b.textContent='Review';b.onclick=()=>{if(current())openEditProductDialog(p)};row.append(text,b);host.append(row);}}
async function geminiReceiptReview(){const host=$('#geminiReceiptMatches'),form=$('#addPurchaseItem'),uid=state.user?.id,epoch=authRefreshVersion,receipt=state.purchases.find(p=>p.id===state.selectedPurchase);if(!host||!form||!uid||!owner()||state.offline||receipt?.status!=='draft'||!receipt.ocr_text)return;const current=()=>host.isConnected&&form.isConnected&&state.user?.id===uid&&authRefreshVersion===epoch&&state.selectedPurchase===receipt.id&&owner();const known=receiptSuggestions(receipt.ocr_text,state.products).map(x=>x.productId),candidate=publicReceiptCandidates(receipt.ocr_text,state.products,known);if(!candidate)return;const result=await geminiTask(db,uid,{task:'rank',query:candidate.query,labels:candidate.rows.map(p=>p.label)},current);if(!current()||result?.status!=='ok')return;const heading=document.createElement('small');heading.textContent='Possible additional products · confirm against original receipt';host.append(heading);for(const p of rankPublicRows(candidate.rows,result.result.order)){const b=document.createElement('button');b.type='button';b.className='btn outline small';b.textContent=p.label;b.onclick=()=>{if(!current())return;const select=form.elements.namedItem('product_id');if(![...select.options].some(o=>o.value===p.id))return;select.value=p.id;select.dispatchEvent(new Event('change'));warn('Product selected. Verify receipt quantity, packaging and amount.',true);};host.append(b);}}
function bindReceiptPackaging(){
 void geminiReceiptReview();
 const form=$('#addPurchaseItem'),panel=$('#smartPackagingPanel');
 if(!form||!panel)return;
 const field=name=>form.elements.namedItem(name),output=$('#smartPackResult'),
  evidenceBox=$('#smartPackEvidence'),clarify=$('#smartPackClarification'),
  checkbox=field('confirm_pack');
 let userChangedRatio=false;
 const update=message=>{
  const result=packagingPreview(form);
  output.textContent=result.complete?
   result.equation+' · Total '+peso(result.lineCost)+' · '+peso(result.costPerUnit)+'/unit':
   (result.issues[0]||'Check the original supplier receipt.');
  output.dataset.state=result.complete?'ready':'needs-review';
  if(message)evidenceBox.textContent=message;
  if(!result.complete){form.dataset.packApplied='false';checkbox.checked=false;}
  return result;
 };
 const set=(key,val)=>{if(field(key)&&val!==null&&val!==undefined&&val!=='')field(key).value=String(val);};
 const infer=({reset=false}={})=>{
  const product=productBy(field('product_id')?.value),outer=field('outer_name')?.value||'case';
  if(reset){
   userChangedRatio=false;
   for(const key of ['per_outer','quoted_cost','quantity','line_cost'])if(field(key))field(key).value='';
   set('per_inner',1);checkbox.checked=false;form.dataset.packApplied='false';
   delete field('quoted_cost').dataset.ownerEdited;
  }
  if(!product){
   clarify.open=false;
   update('Select a product so the assistant can match the exact package.');
   return;
  }
  const receipt=state.purchases.find(p=>p.id===state.selectedPurchase);
  const history=state.purchaseItems.filter(item=>
   state.purchases.some(p=>p.id===item.purchase_id&&p.status==='posted'));
  const found=packagingEvidence({product,outerName:outer,rules:state.packagingRules,
   previous:history,ocrText:receipt?.ocr_text||''});
  const raw=findMatchingReceiptLine(receipt?.ocr_text||'',product);
  const receiptPrice=detectReceiptPrice(raw,Number(field('outer_qty').value),outer);
  if(!found.perOuter&&!userChangedRatio&&receipt?.status==='draft'&&!state.offline){const uid=state.user?.id,phrase=publicLabel([product.brand,product.name,product.pack_size].filter(Boolean).join(' '));if(phrase){const current=()=>form.isConnected&&owner()&&state.user?.id===uid&&field('product_id').value===product.id&&field('outer_name').value===outer&&!userChangedRatio&&!Number(field('per_outer').value);void geminiTask(db,uid,{task:'packaging',label:phrase,outer},current).then(result=>{if(current()&&result?.result?.expression)evidenceBox.textContent='Gemini found printed label expression: '+result.result.expression+' · confirm actual supplier packaging.'});}}
  if(found.perOuter&&!userChangedRatio){set('per_outer',found.perOuter);set('inner_name',found.innerName);}
  if(found.perInner&&!userChangedRatio){set('per_inner',found.perInner);set('unit_name',found.unitName);}
  if(receiptPrice.basis&&receiptPrice.amount&&!field('quoted_cost').dataset.ownerEdited){
   set('price_basis',receiptPrice.basis);set('quoted_cost',receiptPrice.amount);
  }
  const qty=Number(field('outer_qty').value),ratio=Number(field('per_outer').value),
   cost=Number(field('quoted_cost').value);
  const r=update(found.strength==='verified'?'Verified: '+found.source:
   found.strength==='receipt-printed'?'Package multiplier printed on receipt':
   found.strength==='unit-equivalent'?'Same unit as approved catalog':
    'Pack information not confirmed');
  const trusted=['verified','unit-equivalent'].includes(found.strength)&&!userChangedRatio;
  const priceTrusted=Boolean(receiptPrice.basis)||Boolean(field('quoted_cost').dataset.ownerEdited);
  if(r.complete){
   set('quantity',r.units);set('line_cost',r.lineCost.toFixed(2));
   if(trusted&&priceTrusted){
    checkbox.checked=true;form.dataset.packApplied='true';clarify.open=false;
    evidenceBox.textContent='Auto-verified from '+found.source+' · ready to add to draft';
   }else{
    checkbox.checked=false;form.dataset.packApplied='false';
    clarify.open=true;
    evidenceBox.textContent=found.strength==='receipt-printed'?
      'Receipt multiplier found. Check the package and confirm the conversion.':
      'Review the receipt price and package before confirming.';
   }
  }else{
   form.dataset.packApplied='false';checkbox.checked=false;
   if(ratio>0&&qty<=0){clarify.open=false;evidenceBox.textContent='Package rule found. Enter the receipt outer quantity.';}
   else if(!ratio){clarify.open=true;evidenceBox.textContent='Unknown package: how many sellable units per '+outer+'?';}
   else if(cost<=0){clarify.open=true;evidenceBox.textContent='Package quantity identified. Confirm the supplier receipt amount.';}
   else clarify.open=true;
   field('quantity').value='';field('line_cost').value='';
  }
 };
 field('product_id')?.addEventListener('change',()=>infer({reset:true}));
 field('outer_name')?.addEventListener('change',()=>infer({reset:true}));
 field('outer_qty')?.addEventListener('input',()=>infer());
 field('quoted_cost')?.addEventListener('input',e=>{
  if(e.isTrusted)e.target.dataset.ownerEdited='1';
  infer();
 });
 field('price_basis')?.addEventListener('change',()=>infer());
 for(const key of ['per_outer','per_inner','inner_name','unit_name']){
  field(key)?.addEventListener('input',()=>{
   userChangedRatio=true;checkbox.checked=false;form.dataset.packApplied='false';
   const r=update('Manually entered package ratio · verify once to remember it');
   if(r.complete){set('quantity',r.units);set('line_cost',r.lineCost.toFixed(2));}
  });
 }
 checkbox.addEventListener('change',()=>{
  const r=update();
  if(checkbox.checked&&r.complete){
   form.dataset.packApplied='true';set('quantity',r.units);set('line_cost',r.lineCost.toFixed(2));
   evidenceBox.textContent='Verified by Owner · conversion will be remembered when receipt posts';
  }
 });
 $('#applyPackConversion')?.addEventListener('click',()=>{
  const r=update();
  if(!r.complete)return warn(r.issues[0]||'Verify the packaging.');
  checkbox.checked=true;form.dataset.packApplied='true';set('quantity',r.units);
  set('line_cost',r.lineCost.toFixed(2));clarify.open=false;
  evidenceBox.textContent='Owner-verified conversion will be remembered after posting';
 });
 form.addEventListener('jhb:packaging-infer',()=>infer());
 const receipt=state.purchases.find(p=>p.id===state.selectedPurchase);
 const suggestions=receipt?.status==='draft'?receiptSuggestions(receipt.ocr_text,state.products):[];
 if(suggestions.length===1&&suggestions[0].productId){
  field('product_id').value=suggestions[0].productId;
  infer({reset:true});
 }
}
function receiptPackagingDetails(item){
 const detail=item.packaging_detail;
 return detail?.confirmed===true?
  '<br><span class="smart-pack-proof">'+html(detail.outerQty+' '+detail.outerName+' × '+detail.perOuter+' '+detail.innerName+
  ' × '+detail.perInner+' '+detail.unitName+' = '+item.quantity+' sellable units · Owner verified')+'</span>':'';
}
function marginRecommendations(target=.25){
 const rate=Math.max(.05,Math.min(.8,Number(target)||.25));
 return state.products.filter(p=>p.active!==false).map(p=>{
  const cost=costOf(p.id),price=Number(p.selling_price);
  return {p,cost,price,suggested:cost>0?Math.ceil(cost/(1-rate)*100)/100:0,
   actual:cost>0&&price>0?(price-cost)/price:null};
 }).filter(x=>x.cost>0&&x.price>0&&x.actual<rate)
  .sort((a,b)=>a.actual-b.actual).slice(0,15);
}
function marginMarkup(target=.25){
 const results=marginRecommendations(target);
 return results.length?'<div class="smart-rows">'+results.map(x=>
  '<div class="smart-row"><div><strong>'+html(x.p.name)+'</strong><small>Recorded cost '+
  peso(x.cost)+' · Current '+peso(x.price)+' · '+(x.actual*100).toFixed(1)+'% margin</small></div>'+
  '<b>'+peso(x.suggested)+'</b></div>').join('')+'</div>'+
  '<small class="smart-note">Suggested prices are guidance only. Owner approval required to set a selling price.</small>':
  '<p class="smart-note">No products with recorded costs fall below this target.</p>';
}
function smartBasketMarkup873(){const v=bundlePairs873(state.products,state.sales,state.saleItems,state.refunds);return '<section class="panel smart-basket873" data-smart-category="insights"><div class="sectiontop"><h3>Smart basket</h3><span class="tag">History only</span></div><p class="smart-note">Products bought together in at least two loaded sales over 30 days. Sales with refunds are excluded; unusually large baskets are skipped. Current approved prices only.</p>'+ (v.rows.length?'<div class="smart-rows">'+v.rows.map(x=>'<div class="smart-pair873"><div class="pair-photos873">'+x.ids.map(id=>'<span>'+photo(productBy(id),'small')+'</span>').join('')+'</div><div><strong>'+html(x.names.join(' + '))+'</strong><small>'+x.count+' recorded baskets</small></div><b>'+peso(x.cents/100)+'</b></div>').join('')+'</div>':'<p class="smart-note">Not enough repeated combinations in loaded sales.</p>')+'<small class="smart-note">'+v.observed+' observed baskets'+(v.omitted?' · '+v.omitted+' large baskets omitted':'')+' · suggestions only, no discounts or purchases applied.</small></section>'}
function smartOperationsPage(){
 const knowledge=catalogKnowledgeAudit(state.products),consistency=consistencyAudit(state.products,state.stock);const backtest=demandBacktest({sales:state.sales,lines:state.saleItems,refundItems:state.refundItems});
 const insights=storeInsights(state.products,state.sales,state.saleItems,state.stock,state.costs);
 const duplicates=duplicateAudit(state.products);const evidence=catalogEvidenceAlerts(state.products);
 const restock=demandForecast({products:state.products,stock:state.stock,sales:state.sales,lines:state.saleItems,refundItems:state.refundItems}).filter(x=>x.reorder>0).slice(0,15);const budget=purchaseBudget(restock,p=>supplierUnitEvidence(p).latest?.unitCost);
 const alerts=state.products.filter(p=>p.active!==false).map(p=>{
  const e=postedUnitEvidence(p.id,state.purchases,state.purchaseItems,state.suppliers);
  if(e.count<2)return null;
  const old=e.history[1],latest=e.latest;
  const change=old.unitCost>0?(latest.unitCost-old.unitCost)/old.unitCost*100:0;
  const anomaly=costAnomaly(latest.unitCost,e.history.slice(1).map(x=>x.unitCost));return {p,e,change,anomaly};
 }).filter(Boolean).sort((a,b)=>Math.abs(b.change)-Math.abs(a.change)).slice(0,10);
 const row=(name,small,right)=>`<div class="smart-row"><div><strong>${html(name)}</strong><small>${html(small)}</small></div><b>${right}</b></div>`;
 return `<div class="smart-hub j458-smart flow-smart710 signature-intelligence951" id="smartOperationsHub">
 <header class="smart-hub-header j458-ai-header"><div class="j458-ai-title"><div><h2>Store intelligence</h2></div></div><span id="geminiConnectionState" class="j458-ai-state" role="status">Not tested</span><details class="j553-ai-diagnostics"><summary>AI tools &amp; diagnostics</summary><div class="j458-ai-controls"><button type="button" id="geminiCheck">Test Gemini</button><button type="button" id="aiStatusCheck">Engine status</button><button type="button" id="geminiPhotoReset">Photo permission</button></div><div id="aiStatusDetails" aria-live="polite"></div></details></header>
 <div class="aura-smart-label997">Last 30 days · review before acting</div><div class="smart-kpis">
 <div><span>30-day revenue</span><b>${peso(insights.revenue)}</b></div>
 <div><span>Units sold</span><b>${insights.sold}</b></div>
 <div><span>Restock attention</span><b>${restock.length}</b></div>
 <div><span>Possible duplicates</span><b>${duplicates.length}</b></div></div>
 <div class="smart-filter-bar" role="group" aria-label="Filter smart operations"><button type="button" data-smart-filter="all" aria-pressed="true">All</button><button type="button" data-smart-filter="catalog" aria-pressed="false">Catalog</button><button type="button" data-smart-filter="inventory" aria-pressed="false">Inventory</button><button type="button" data-smart-filter="pricing" aria-pressed="false">Pricing</button><button type="button" data-smart-filter="insights" aria-pressed="false">Insights</button><button type="button" data-smart-filter="tools" aria-pressed="false">Tools</button></div>
 <div class="j553-smart-groups"><section class="j553-smart-group" data-smart-group="review" aria-label="Catalog review"><h3 class="j553-group-title">Catalog review</h3><div class="smart-grid"><section class="panel j450-evidence" data-smart-category="catalog"><div class="sectiontop"><h3>Catalog review queue</h3><span class="tag">${evidence.issues.length+evidence.barcodeConflicts.length}</span></div><div class="smart-rows">${evidence.barcodeConflicts.slice(0,8).map(x=>`<div class="smart-row"><div><strong>Shared barcode ${html(x.code)}</strong><small>${html(x.rows.map(p=>p.name+' '+p.pack).join(' / '))}</small></div><button class="btn outline small" data-smart-edit="${html(x.rows[0].id)}">Inspect</button></div>`).join('')}${evidence.issues.slice(0,8).map(x=>`<div class="smart-row"><div><strong>${html(x.name||'Unnamed product')}</strong><small>${html(x.flags.join(' · '))}</small></div><button class="btn outline small" data-smart-edit="${html(x.id)}">Inspect</button></div>`).join('')||(!evidence.barcodeConflicts.length?'<p class="smart-note">No missing fields or shared barcodes detected.</p>':'')}</div><small class="smart-note">Review only. No automatic changes to approved product identity or price.</small></section>
<section class="panel" data-smart-category="catalog"><div class="sectiontop"><h3>Catalog consistency</h3><span class="tag">${consistency.affected} affected</span></div><div class="smart-rows">${consistency.issues.map(x=>`<div class="smart-row"><div><strong>${html(x.name)}</strong><small>${html(x.reason)}</small></div><button type="button" class="btn outline small" data-smart-edit="${html(x.id)}">Inspect</button></div>`).join('')||'<p class="smart-note">No catalog consistency warnings in loaded records.</p>'}</div><p class="smart-note">${consistency.stockIssues} stock-record warnings · read-only checks; no automatic merging or price changes.</p></section>
<section class="panel" data-smart-category="catalog"><div class="sectiontop"><h3>Duplicate audit</h3><span class="tag">${duplicates.length}</span></div>
 ${duplicates.length?`<div class="smart-rows">${duplicates.slice(0,20).map(({a,b,priceConflict,needReview,reason})=>
 `<div class="smart-row"><div><strong>${html(a.name)}</strong><small>${html(a.name)} / ${html(b.name)} · ${html(reason)} · ${html(a.sku)} / ${html(b.sku)}</small></div><div class="smart-actions"><button class="btn outline small" data-smart-edit="${html(a.id)}">Inspect</button><button class="btn outline small" data-smart-edit="${html(b.id)}">Other record</button>${!needReview?`<button class="btn light small" data-merge-exact="${html(a.id)}" data-merge-from="${html(b.id)}">Merge exact</button>`:''}</div></div>`).join('')}</div>`:
 '<p class="smart-note">No reliable duplicates detected.</p>'}
 <small class="smart-note">Different barcodes, pack sizes and approved prices are not automatically merged. Review exact matches before merging.</small></section></div></section>
<section class="j553-smart-group" data-smart-group="inventory" aria-label="Inventory &amp; expiry"><h3 class="j553-group-title">Inventory &amp; expiry</h3><div class="smart-grid"><section class="panel smart-expiry-panel" data-smart-category="inventory"><div class="sectiontop"><h3>Expiry monitoring</h3><span class="tag" id="smartExpiryCount">Checking…</span></div>
 <p class="smart-note">Record printed expiry dates; inventory remains unchanged.</p>
 <label>Show batches<select id="expiryFilter881"><option value="all">All loaded</option><option value="expired">Expired</option><option value="urgent">Within 7 days</option><option value="soon">8–30 days</option><option value="tracked">Later</option></select></label><div class="living-actions880"><button type="button" class="btn outline small" id="expiryPrev881">Previous</button><span id="expiryPage881" role="status"></span><button type="button" class="btn outline small" id="expiryNext881">Next</button></div><div id="smartExpiryResults" aria-live="polite"><p class="smart-note">Loading dated batches…</p></div>
 <form id="smartExpiryForm" class="smart-expiry-form">
 <label>Product<select name="product_id" required><option value="">Select product</option>${state.products.filter(p=>p.active!==false&&!p.merged_into).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(p=>
 '<option value="'+html(p.id)+'">'+html(p.name+' · '+(p.pack_size||p.unit||'unit'))+'</option>').join('')}</select></label>
 <label>Expiry date<input name="expiry_date" type="date" required></label>
 <label>Quantity<input name="quantity" type="number" min="1" max="1000000" step="1" placeholder="Lot quantity" required></label>
 <label>Lot code (optional)<input name="batch_code" maxlength="70"></label>
 <button class="btn small" type="submit">Record expiry</button></form></section>
<section class="panel" data-smart-category="inventory"><div class="sectiontop"><h3>Predictive restocking</h3><span class="tag">30-day history · 7-day lead</span></div>
 ${restock.length?`<div class="smart-rows">${budget.rows.map(x=>
 row(x.product.name,`Stock ${x.available} · ${x.sold} net units · ${x.span} days · ${x.confidence} evidence`,'+'+x.reorder+' est.'+(x.budget===null?'':' · '+peso(x.budget)))).join('')}</div><p class="smart-note">Estimated purchase budget: ${peso(budget.total)}${budget.missing?' · '+budget.missing+' items without verified receipt costs':''}</p>`:
 '<p class="smart-note">No supported reorder estimate yet. Check stock and record at least seven selling days.</p>'}
 <small class="smart-note">Forecast uses recorded net units and observed history, skips untracked stock and sparse records. Stockouts may suppress demand. No order is created.</small></section>
<section class="panel" data-smart-category="inventory"><div class="sectiontop"><h3>Smart receipt converter</h3><button class="btn outline small" data-smart-go="receipts">Open receipts</button></div>
 <p class="smart-note">Clarify cases → inner packs → sellable pieces and exactly what the receipt price refers to.</p>
 <p class="smart-example">10 cases × 12 bottles = 120 bottles</p>
 <p class="smart-example">1 box × 50 inner units × 20 packs = 1,000 packs</p></section></div></section>
<section class="j553-smart-group" data-smart-group="pricing" aria-label="Pricing &amp; supplier costs"><h3 class="j553-group-title">Pricing &amp; supplier costs</h3><div class="smart-grid"><section class="panel" data-smart-category="pricing"><div class="sectiontop"><h3>Profit margin assistant</h3><button class="btn outline small" data-smart-go="pricing">Manage prices</button></div>
 <label class="smart-target">Target gross margin <input id="targetSmartMargin" type="number" min="5" max="80" step="5" value="25">%</label>
 <div id="smartMarginResults">${marginMarkup(.25)}</div></section>
<section class="panel" data-smart-category="pricing"><div class="sectiontop"><h3>Supplier price tracker</h3><button class="btn outline small" data-smart-go="compare">Full comparison</button></div>
 ${alerts.length?`<div class="smart-rows">${alerts.map(x=>
 row(x.p.name,`${x.e.latest.supplier} · Latest ${peso(x.e.latest.unitCost)}/unit${x.anomaly?.flag?' · Unusual cost vs history':''}`,
 `<span class="${x.change>0?'smart-warning':'smart-positive'}">${x.change>0?'+':''}${x.change.toFixed(1)}%</span>`)).join('')}</div>`:
 '<p class="smart-note">Need at least two posted receipts per product to compare costs.</p>'}
 <small class="smart-note">Recorded supplier prices only, not invented online quotes.</small></section></div></section>
<section class="j553-smart-group" data-smart-group="insights" aria-label="Sales &amp; demand"><h3 class="j553-group-title">Sales &amp; demand</h3><div class="smart-grid"><section class="panel" data-smart-category="insights"><div class="sectiontop"><h3>Sales intelligence</h3><span class="tag">Recorded history</span></div>
 <h4>Best sellers</h4><div class="smart-rows">${insights.top.filter(x=>x.sold>0).map(x=>
 row(x.product.name,`${x.available} remaining`,x.sold+' sold')).join('')||'<p class="smart-note">No recent sales.</p>'}</div>
 <h4>Slow movers</h4><p class="smart-note">${insights.slow.length} stocked products had no sales over the past 30 days.</p>
 <h4>Low margins</h4><p class="smart-note">${insights.lostMargin.length} products fall below 15% margin, based on recorded costs.</p></section>
${smartBasketMarkup873()}<section class="panel" data-smart-category="insights"><div class="sectiontop"><h3>Demand forecast check</h3><span class="tag">${backtest.status==='diagnostic'?'Holdout test':'Insufficient history'}</span></div><p class="smart-note">${backtest.status==='diagnostic'?`${backtest.products} products · ${backtest.days} recorded sales days · mean absolute error ${backtest.mae} units · ${backtest.wape===null?'percentage unavailable':backtest.wape+'% weighted error'}`:'At least 14 observed sales days and three selling days per product are needed.'} Diagnostic of a simple historical mean, not production forecast accuracy; missing sales days are excluded.</p></section></div></section>
<section class="j553-smart-group" data-smart-group="maintenance" aria-label="Catalog &amp; photo maintenance"><h3 class="j553-group-title">Catalog &amp; photo maintenance</h3><div class="smart-grid"><section class="panel" data-smart-category="catalog"><div class="sectiontop"><h3>Catalog knowledge</h3><span class="tag">${knowledge.total} active</span></div>
 <div class="smart-rows">${['image','source','category','brand','pack','barcode_missing','barcode_unverified','metadata'].map(k=>row(knowledgeIssueLabel[k],k==='barcode_missing'?'Optional for bakery or bulk goods':'Fields to review',String(knowledge.counts[k]))).join('')}</div>
 <div id="geminiCatalogReview" aria-live="polite"></div>${reconciliationMarkup()}<h4>Priority checks (${knowledge.priorityCount})</h4><div class="smart-rows">${knowledge.priority.map(r=>`<div class="smart-row"><div><strong>${html(r.name)}</strong><small>${html(r.issues.map(i=>knowledgeIssueLabel[i]).join(' · '))}</small></div><button type="button" class="btn outline small" data-smart-edit="${html(r.id)}">Inspect</button></div>`).join('')||'<p class="smart-note">No priority field gaps found in the loaded catalog.</p>'}</div><small class="smart-note">Presence checks only, not independent verification. Owner photos and internal barcodes may be valid without public evidence. Prices are unchanged.</small></section>
<section class="panel" data-smart-category="catalog"><div class="sectiontop"><h3>Product photo quality</h3><button class="btn outline small" id="checkCatalogImages">Check images</button></div>
 <p class="smart-note">Checks up to 30 product images for broken links and low resolution. Never replaces photos without exact reference evidence.</p>
 <div id="smartImageResults" aria-live="polite"></div></section>
<section class="panel smart-correction-history" data-smart-category="catalog"><div class="sectiontop"><h3>Photo correction history</h3><span class="tag">Undo available</span></div>
 <div id="smartPhotoHistory" aria-live="polite"><p class="smart-note">Loading corrections…</p></div></section>
<section class="panel" data-smart-category="catalog"><div class="sectiontop"><h3>Bulk catalog editor</h3><span class="tag">Owner review</span></div>
 <p class="smart-note">CSV: SKU or barcode, plus optional name, brand, pack_size, category, description or image_url. No price or inventory import.</p>
 <input id="smartBulkFile" type="file" accept=".csv,text/csv" aria-label="Bulk product corrections">
 <div class="smart-actions"><button class="btn outline small" id="downloadBulkTemplate">CSV template</button>
 <button class="btn small" id="applyBulkCorrections" disabled>Apply reviewed changes</button></div>
 <div id="smartBulkPreview" aria-live="polite"></div></section></div></section>
<section class="j553-smart-group" data-smart-group="tools" aria-label="Bakery &amp; store tools"><h3 class="j553-group-title">Bakery &amp; store tools</h3><div class="smart-grid">${bakeryPlannerMarkup()}
${bakeryJournalMarkup()}
${preorderMarkup()}
<section class="panel" data-smart-category="tools"><div class="sectiontop"><h3>Shelf label printer</h3><span class="tag">Approved prices</span></div>
 <p class="smart-note">Choose a category or search before printing up to 100 approved price labels.</p><label>Search labels<input type="search" id="labelSearch881" placeholder="Name, SKU or barcode"></label><label>Category<select id="labelCategory881"><option value="all">All categories</option></select></label><p id="labelCount881" role="status"></p>
 <button class="btn light small" id="printShelfLabels">Print labels</button></section></div></section></div>
 </div>`;
}
// Stock is never deducted from an expiry reminder: this is a package-label register.
function bindSmartExpiry(){
 const host=$('#smartExpiryResults'),form=$('#smartExpiryForm');
 if(!host||!form||!owner()||state.offline)return;
 const today=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
 const thirty=new Date(Date.now()+30*86400000+8*3600000).toISOString().slice(0,10),seven=new Date(Date.now()+7*86400000+8*3600000).toISOString().slice(0,10);
 const uid=state.user?.id,filter=$('#expiryFilter881'),prev=$('#expiryPrev881'),next=$('#expiryNext881'),pageLabel=$('#expiryPage881');let loaded=[],page=0,ready=false;
 const current=()=>host.isConnected&&owner()&&state.user?.id===uid&&!state.offline;
 const paint=()=>{if(!current()||!ready)return;const v=expiryPage881(loaded,today,seven,thirty,filter?.value||'all',page);page=v.index;if(prev)prev.disabled=page===0;if(next)next.disabled=page+1>=v.pages;if(pageLabel)pageLabel.textContent=(page+1)+' / '+v.pages+' · '+v.total+' loaded matches';host.innerHTML=v.rows.length?'<div class="smart-rows">'+v.rows.map(x=>{const p=state.products.find(p=>p.id===x.product_id),status={expired:'Expired',urgent:'Within 7 days',soon:'Due soon',tracked:'Tracked'}[x.status];return '<div class="smart-row"><div><strong>'+html(p?.name||'Archived product')+'</strong><small>'+html(x.batch_code||'Lot unspecified')+' · '+html(x.quantity)+' units · '+html(x.expiry_date)+'</small></div><b class="'+(x.status==='expired'?'smart-expired':x.status==='tracked'?'smart-positive':'smart-warning')+'">'+status+'</b></div>'}).join('')+'</div>':'<p class="smart-note">No matching dated product lots in loaded records.</p>';};
 filter?.addEventListener('change',()=>{page=0;paint()});prev?.addEventListener('click',()=>{page--;paint()});next?.addEventListener('click',()=>{page++;paint()});
 const refresh=async()=>{ready=false;host.textContent='Checking expiry batches…';if(prev)prev.disabled=true;if(next)next.disabled=true;const {data,error}=await db.from('product_expiry_batches_v65').select('id,product_id,batch_code,quantity,expiry_date').order('expiry_date',{ascending:true}).limit(80);if(!current())return;if(error){host.textContent='Expiry records unavailable. Try again later.';return}loaded=data||[];const summary=expirySummary(loaded,today,seven,thirty),count=$('#smartExpiryCount');if(count)count.textContent=summary.expired+' expired · '+summary.urgent+' within 7 days · '+summary.soon+' within 30 days'+(loaded.length===80?' · first 80 records':'');ready=true;page=0;paint()};
 form.addEventListener('submit',event=>{
  event.preventDefault();if(state.busy||state.offline)return;
  const fd=new FormData(form),pid=String(fd.get('product_id')||''),date=String(fd.get('expiry_date')||'');
  const quantity=Number(fd.get('quantity'));
  if(!state.products.some(p=>p.id===pid&&p.active!==false)||!/^\d{4}-\d\d-\d\d$/.test(date)||
   !Number.isSafeInteger(quantity)||quantity<1||quantity>1000000)return warn('Confirm product, expiry and batch quantity.');
  void task(async()=>{
   const {error}=await db.from('product_expiry_batches_v65').insert({
    product_id:pid,expiry_date:date,quantity,batch_code:String(fd.get('batch_code')||'').trim().slice(0,70),created_by:state.user.id
   });
   if(error)throw error;
   form.reset();warn('Expiry recorded · stock unchanged',true);await refresh();
  });
 });
 void refresh();
}
function bindPhotoCorrectionHistory(){
 const host=$('#smartPhotoHistory');
 if(!host||!owner()||state.offline)return;
 const refresh=async()=>{
  const {data,error}=await db.from('catalog_photo_changes_v65')
   .select('id,product_id,old_image_url,new_image_url,action,changed_at,related_change_id')
   .order('changed_at',{ascending:false}).limit(16);
  if(!host.isConnected)return;
  if(error){host.textContent='Correction history is temporarily unavailable.';return}
  const reverted=new Set((data||[]).map(x=>x.related_change_id).filter(Boolean));
  host.innerHTML=(data||[]).length?'<div class="smart-rows">'+data.slice(0,10).map(x=>{
   const p=state.products.find(p=>p.id===x.product_id);
   const canUndo=x.action==='apply'&&!reverted.has(x.id)&&p?.image_url===x.new_image_url;
   return '<div class="smart-row"><div><strong>'+html(p?.name||'Archived product')+'</strong>'+
    '<small>'+html(x.action==='undo'?'Photo restored':'Photo improved')+' · '+html(String(x.changed_at).slice(0,10))+'</small></div>'+
    (canUndo?'<button class="btn outline small" data-undo-photo="'+html(x.id)+'">Undo</button>':'')+'</div>';
  }).join('')+'</div>':'<p class="smart-note">Verified photo corrections will appear here.</p>';
 };
 host.addEventListener('click',e=>{
  const btn=e.target.closest('[data-undo-photo]');if(!btn||state.busy)return;
  if(!confirm('Restore the previous photo? A history record will be kept.'))return;
  btn.disabled=true;
  void task(async()=>{
   const {data,error}=await db.rpc('undo_catalog_photo_change_v65',{p_change_id:btn.dataset.undoPhoto});
   if(error||!data?.updated)throw error||Error('Image has changed; refresh the catalog.');
   state.products=state.products.map(p=>p.id===data.product_id?{...p,image_url:data.image_url,image_source_url:data.image_source_url}:p);
   persistApprovedCache();warn('Previous photo restored',true);await refresh();deferCatalogRender();
  });
 });
 void refresh();
}
function applySmartOperationsFilter(root,selected){
 if(!root)return;
 for(const b of root.querySelectorAll('[data-smart-filter]'))b.setAttribute('aria-pressed',String(b.dataset.smartFilter===selected));
 for(const group of root.querySelectorAll('[data-smart-group]')){
  let visible=0;for(const panel of group.querySelectorAll('.smart-grid>.panel')){panel.hidden=selected!=='all'&&panel.dataset.smartCategory!==selected;if(!panel.hidden)visible++;}
  group.hidden=visible===0;
 }
}
function bindSmartOperations(){
 if(state.page!=='smart'||!owner())return;
 void geminiCatalogReview();
 const picker=document.querySelector('.smart-filter-bar');
 picker?.addEventListener('click',event=>{
  const choice=event.target.closest('[data-smart-filter]');if(!choice)return;
  const selected=choice.dataset.smartFilter;
  applySmartOperationsFilter(document.querySelector('#smartOperationsHub'),selected);
 });
 document.querySelectorAll('[data-smart-go]').forEach(b=>b.onclick=()=>{state.page=b.dataset.smartGo;render();});
 document.querySelectorAll('[data-smart-edit]').forEach(b=>b.onclick=()=>{const p=productBy(b.dataset.smartEdit);if(p)openEditProductDialog(p);});
 document.querySelectorAll('[data-merge-exact]').forEach(b=>b.onclick=()=>{
  if(state.busy||state.offline)return;
  const a=productBy(b.dataset.mergeExact),d=productBy(b.dataset.mergeFrom);
  if(!a||!d||!confirm('Merge "'+d.name+'" into "'+a.name+'"?\n\nOnly identical variants and Owner prices can merge. The old record is archived.'))return;
  void task(async()=>{const {error}=await db.rpc('merge_safe_catalog_duplicates_v62',{p_keep:a.id,p_drop:d.id});if(error)throw error;warn('Exact duplicate merged',true);await load();});
 });
 $('#targetSmartMargin')?.addEventListener('input',e=>{const value=Number(e.target.value);if(value>=5&&value<=80){const area=$('#smartMarginResults');if(area)area.innerHTML=marginMarkup(value/100);}});
 $('#downloadBulkTemplate')?.addEventListener('click',()=>{
  const blob=new Blob(['sku,barcode,name,brand,pack_size,category,description,image_url\n'],{type:'text/csv'});
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='johairahs-catalog-template.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),700);
 });
 $('#smartBulkFile')?.addEventListener('change',async e=>{
  const file=e.target.files?.[0],area=$('#smartBulkPreview'),button=$('#applyBulkCorrections');
  currentBulkPreview=[];button.disabled=true;if(!file)return;
  try{
   if(file.size>150000)throw Error('Maximum CSV size is 150 KB.');
   currentBulkPreview=previewBulkRows(parseCSV(await file.text()),state.products);
   const ready=currentBulkPreview.filter(x=>x.status==='ready');
   if(ready.length>50)throw Error('Use at most 50 changed products per batch.');
   area.innerHTML='<p class="smart-note">'+ready.length+' ready · '+currentBulkPreview.filter(x=>x.status==='unmatched').length+
    ' unmatched</p><div class="smart-rows">'+ready.slice(0,15).map(x=>'<div class="smart-row"><strong>'+html(x.product.name)+
    '</strong><small>'+html(Object.keys(x.changes).join(', '))+'</small></div>').join('')+'</div>';
   button.disabled=!ready.length;
  }catch(error){area.textContent=error.message;}
 });
 $('#applyBulkCorrections')?.addEventListener('click',()=>{
  const ready=currentBulkPreview.filter(x=>x.status==='ready');
  if(!ready.length||ready.length>50||state.busy||!confirm('Apply '+ready.length+' product corrections? Selling prices, stock and barcodes are excluded.'))return;
  void task(async()=>{
   let count=0,skipped=0;
   for(const x of ready){
    if(!owner())break;
    const original=state.products.find(p=>p.id===x.product.id);if(!original?.active){skipped++;continue;}
    const changes={...x.changes};
    if(changes.category){if(!CATEGORY_ORDER.includes(changes.category)){skipped++;continue;}changes.category_manual=true;}
    const {data,error}=await db.rpc('safe_bulk_catalog_edit_v62',{
     p_id:original.id,p_changes:changes,p_expected_updated_at:original.updated_at||null
    });
    if(error||!data?.saved)skipped++;else count++;
   }
   currentBulkPreview=[];warn(count+' products corrected, '+skipped+' skipped',true);await load();
  });
 });
 const labelBtn881=$('#printShelfLabels'),labelQuery881=$('#labelSearch881'),labelCategory881=$('#labelCategory881');
 if(labelCategory881)for(const c of [...new Set(state.products.filter(p=>p.active!==false&&!p.merged_into).map(p=>String(p.category||'Other')))].sort()){const o=document.createElement('option');o.value=c;o.textContent=c;labelCategory881.append(o)}
 const labels881=()=>labelCandidates881(state.products,labelQuery881?.value||'',labelCategory881?.value||'all');const countLabels881=()=>{const v=labels881(),out=$('#labelCount881');if(out)out.textContent=v.rows.length+' of '+v.total+' matching approved labels';if(labelBtn881)labelBtn881.disabled=!v.rows.length};labelQuery881?.addEventListener('input',countLabels881);labelCategory881?.addEventListener('change',countLabels881);if(labelBtn881)countLabels881();
 labelBtn881?.addEventListener('click',()=>{
  if(!owner()||state.offline)return;const selected=labels881().rows;
  if(!selected.length)return warn('No products to print.');
  const win=window.open('','_blank');if(!win)return warn('Allow pop-ups to print labels.');
  win.document.open();win.document.write(printLabelHtml(selected));win.document.close();
 });
 $('#checkCatalogImages')?.addEventListener('click',async e=>{
  const button=e.currentTarget,container=$('#smartImageResults');if(!container)return;
  button.disabled=true;container.textContent='Checking photo quality…';
  const issues=[],list=state.products.filter(p=>p.active!==false).slice(0,30);
  for(const p of list){
   const url=safeRetailProductImage(p.image_url);
   if(!url){issues.push(p.name+(deprecatedFactsPhoto(p.image_url)?' · outdated community photo · find retailer match':' · missing trusted retailer photo'));continue;}
   const outcome=await new Promise(resolve=>{
    const img=new Image();let finished=false;
    const done=x=>{if(finished)return;finished=true;clearTimeout(timeout);resolve(x)};
    const timeout=setTimeout(()=>done({error:true}),4200);
    img.onload=()=>done({width:img.naturalWidth,height:img.naturalHeight});
    img.onerror=()=>done({error:true});
    img.referrerPolicy='no-referrer';img.src=url;
   });
   if(outcome.error)issues.push(p.name+' · image unavailable');
   else if(outcome.width<420||outcome.height<420)issues.push(p.name+' · low resolution '+outcome.width+'×'+outcome.height);
  }
  container.replaceChildren();
  const lead=document.createElement('p');lead.className='smart-note';lead.textContent=issues.length+' issues in '+list.length+' photos checked';container.append(lead);
  const ul=document.createElement('ul');ul.className='smart-photo-list';for(const issue of issues.slice(0,25)){const li=document.createElement('li');li.textContent=issue;ul.append(li)}container.append(ul);
  button.disabled=false;
 });
 bindSmartExpiry();
 if(!state.offline){const account=state.user?.id;const allowed=()=>Boolean(account&&state.user?.id===account&&owner()&&!state.offline&&state.page==='smart');let handoverStorage;try{handoverStorage=localStorage}catch{}mountOwnerPreview(document,{getState:()=>state,getHandoverCoverage:()=>ownerHandoverCoverage(account),allowed,account,storage:handoverStorage});mountReadinessPreview(document,{allowed,getSnapshot:()=>{const photoEvidence=catalogPhotoEvidence(state.products,state.productPhotos,ownerCatalogPhotoEvidence);return {build:currentAppVersion(),ai:aiClientMetrics(),photos:photoEvidence.summary,photoRows:photoEvidence.items}},openProduct:id=>{if(allowed()){const product=productBy(id);if(product)openEditProductDialog(product)}},checkLocal:()=>localReadiness({build:document.querySelector('meta[name="app-build"]')?.content}),checkHost:()=>probeRetailHost({online:!state.offline&&navigator.onLine}),checkProvider:()=>allowed()?requestAI(db,account,{task:'status'},allowed):null});}
 bindPhotoCorrectionHistory();
}
function focusReceiptReview(){if(state.page==='receipts'){state.atelierView986={uid:state.user?.id||'',group:'receipts',key:'review'};document.querySelector('[data-atelier986=receipts]')?.dispatchEvent(new CustomEvent('atelier-select986',{detail:{key:'review'}}));}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(state.page==='receipts')$('#op382ReceiptReview')?.scrollIntoView({block:'start',behavior:'instant'})}))}
function receivingPreview873(selected,items){if(!selected||!items.length)return '';const first=receiptComposition873(items,state.products,24),v=first.more?receiptComposition873(items,state.products,items.length):first;if(!v.rows.length)return '';return '<details class="receiving-preview873 receiving-unbox879" open><summary class="receiving-title873"><strong>'+(selected.status==='posted'?'Recorded delivery':'Delivery preview')+'</strong><small>'+v.units+' matched sellable units'+(v.invalid?' · '+v.invalid+' unmatched/invalid lines omitted':'')+'</small><span class="receiving-toggle879" aria-hidden="true"></span></summary><div class="receiving-box873 receiving-all883" tabindex="0" role="region" aria-label="All matched receipt products; scroll to inspect">'+v.rows.map(x=>'<div class="receiving-product873"><span class="receiving-photo873">'+photo(productBy(x.id),'small')+'</span><small>'+html(x.name)+'</small><b>'+x.units+' pcs</b><small class="receiving-unit883">'+peso(x.cents/x.units/100)+' / unit</small></div>').join('')+(v.more?'<small class="receiving-more873">+'+v.more+' more products</small>':'')+'</div><small class="muted">'+(selected.status==='posted'?'Posted receipt · inventory updated by the existing workflow.':'Preview only · no stock is added until the receipt is posted.')+'</small></details>'}
function receivingPostingReview(purchaseId,purchases,purchaseItems,products,suppliers){
 const receipt=purchases.find(p=>p.id===purchaseId&&p.status==='draft');
 if(!receipt)return null;
 const items=purchaseItems.filter(i=>i.purchase_id===receipt.id);
 if(!items.length)return null;
 const totals=receiptComposition873(items,products,items.length);
 if(totals.invalid||totals.units<1||!Number.isSafeInteger(totals.units)||!Number.isSafeInteger(totals.cents))return null;
 const compact=value=>String(value??'').replace(/\s+/g,' ').trim().slice(0,100);
 const supplier=compact(suppliers.find(x=>x.id===receipt.supplier_id)?.name)||'Supplier not listed';
 const invoice=compact(receipt.invoice_no)||'No invoice number';
 return {id:receipt.id,message:[
  'Post this supplier receipt and add stock?',
  supplier+' · '+invoice+(compact(receipt.purchased_on)?' · '+compact(receipt.purchased_on):''),
  items.length+(items.length===1?' line':' lines')+' · '+totals.units+' sellable units',
  'Total cost: '+peso(totals.cents/100),
  'Posting cannot be undone here.'
 ].join('\n'),duplicate:duplicateInvoices(receipt,purchases).some(p=>p.status==='posted')};
}
async function postPurchaseFromReview(){
 if(!owner()||state.offline||state.busy)return;
 const review=receivingPostingReview(state.selectedPurchase,state.purchases,state.purchaseItems,state.products,state.suppliers);
 if(!review)return warn('Open a draft with complete purchase lines before posting.');
 if(review.duplicate&&!confirm('This invoice number already appears on a posted receipt. Confirm this is a separate purchase.'))return;
 if(!confirm(review.message))return;
 return task(async()=>{
  if(!owner()||state.offline||state.selectedPurchase!==review.id||!state.purchases.some(p=>p.id===review.id&&p.status==='draft'))return warn('The selected draft changed. Review it before posting.');
  const {error}=await db.rpc('post_purchase',{p_purchase_id:review.id});
  if(error)throw error;
  warn('Purchase posted and inventory increased',true);await load();
 });
}
function receiptsPage(){let selected=state.purchases.find(x=>x.id===state.selectedPurchase)||state.purchases.find(x=>x.status==='draft');if(selected)state.selectedPurchase=selected.id;let items=selected?state.purchaseItems.filter(x=>x.purchase_id===selected.id):[];const reconciliation=receiptReconciliation(selected?.ocr_text,items);const totals=receiptSummary(state.purchases);return `<div class="op382-workspace op382-receipts j330-supplier-workspace j363-receipts j410-receipts flow-receipts700 signature-receiving951" data-atelier986="receipts">${atelierOverview986('receiving',totals.total,'Receipt journal',[['Drafts',totals.draft,'low'],['Posted',totals.posted,'in']])}${atelierNav986('Receiving workflow',[['capture','Capture',null],['review','Review',totals.draft],['history','History',totals.total]])}<section class="panel op382-capture receiving-desk860" data-atelier-pane986="capture"><div class="atelier-task-head986"><span class="atelier-task-icon986">${uiIcon('camera')}</span><div><h2>New delivery</h2><p>Stock updates only after review and posting.</p></div></div><form id="addReceipt" class="jhb-receipt-form"><div class="formgrid"><div class="field"><label>Supplier</label><select name="supplier_id" required><option value="">Select supplier</option>${options(state.suppliers)}</select></div><div class="field"><label>Receipt date</label><input type="date" name="purchased_on" value="${new Date().toLocaleDateString('en-CA')}" required/></div><div class="field"><label>Receipt / Invoice no.</label><input name="invoice_no" placeholder="Optional but recommended"/></div><div class="field jhb-receipt-capture atelier-upload986"><label>Receipt (photo or PDF, max 8 pages)</label><input type="file" name="receipt" accept="image/*,.heic,.heif,.pdf,application/pdf"/><button type="button" class="btn outline" id="supplierCamera">${uiIcon('camera')} Scan receipt</button><input type="file" name="cameraReceipt" accept="image/*" capture="environment" hidden/><small id="receiptFileNotice" role="status"></small></div></div><button class="btn" ${state.suppliers.length?'':'disabled'}>Save draft</button></form><div id="offlineReceiptQueue" aria-live="polite"></div>${state.suppliers.length?'':'<p class="muted">Create a supplier first.</p>'}</section><section class="panel op382-receipt-review" id="op382ReceiptReview" data-atelier-pane986="review"><div class="sectiontop"><h2>Receipt review</h2>${selected?`<span class="tag ${selected.status==='posted'?'ok':'warn'}">${html(selected.status)}</span>`:''}</div><p class="receiving-flow870 receiving-status901" role="status">${selected?.status==='posted'?'Receipt posted to stock':selected?'Verify sellable units and costs before posting':'Choose a receipt from history or capture a new delivery.'}</p>${selected?`<div class="aura-receipt-review995"><aside class="aura-receipt-evidence995"><small class="aura-section-label995">SOURCE EVIDENCE</small><p class="muted">${html(state.suppliers.find(s=>s.id===selected.supplier_id)?.name||'')} · ${fmtDate(selected.purchased_on)}</p>${selected.receipt_path?`<button class="btn outline small" style="margin-top:12px" data-openreceipt="${selected.id}">View original</button>`:''}<div class="divider"></div>${selected.ocr_text?`<details><summary class="link">OCR text · verify</summary><pre style="white-space:pre-wrap;overflow:auto;max-height:240px;font-size:12px">${html(selected.ocr_text)}</pre></details><div class="divider"></div>`:''}</aside><div class="aura-receipt-items995">${selected.ocr_text&&selected.status==='draft'?receiptOcrSuggestions(selected):''}${selected.status==='draft'?`<form id="addPurchaseItem"><div class="field"><label>Matched product</label><select required name="product_id"><option value="">Choose product</option>${options(state.products.filter(p=>p.active!==false))}</select></div><div class="formgrid"><div class="field"><label>Verified sellable units</label><input type="number" min="1" step="1" name="quantity" required placeholder="e.g. 80"/></div><div class="field"><label>Total line cost (₱)</label><input type="number" min="0" step="0.01" name="line_cost" required placeholder="1015.00"/></div></div>${packagingWorksheet()}<button class="btn light">+ Add item</button></form>`:''}<div class="divider"></div><h3>Receipt items</h3>${receivingPreview873(selected,items)}${items.map(x=>`<div class="cartline"><div><b>${html(productBy(x.product_id)?.name||x.description)}</b><br><span class="muted">${x.quantity} sellable units · ${peso(Number(x.line_cost)/x.quantity)}/unit${receiptPackagingDetails(x)}</span></div><div><b>${peso(x.line_cost)}</b>${selected.status==='draft'?`<br><button class="btn outline small" data-deleteitem="${x.id}">Remove</button>`:''}</div></div>`).join('')||empty('No receipt items','Add products with verified quantities.')}<div class="total"><span>Total:</span><span>${peso(items.reduce((s,x)=>s+Number(x.line_cost),0))}</span></div>${selected.status==='draft'&&reconciliation.status!=='unavailable'?`<div class="notice">${reconciliation.status==='conflicting_totals'?'OCR found conflicting totals. Check the original.':reconciliation.status==='matches'?'Entered lines match the OCR total (verify original).':'OCR total '+peso(reconciliation.total/100)+' · difference '+peso(reconciliation.difference/100)+'. Check discounts, taxes and missing lines.'}</div>`:''}${selected.status==='draft'?`<button class="btn" id="postPurchase" ${items.length?'':'disabled'}>✓ Approve & add stock</button>`:''}</div></div>`:empty('Choose a receipt','Select or create a draft.')}</section><section class="panel op382-receipt-history" data-atelier-pane986="history"><div class="sectiontop"><h2>Receipt history</h2></div><div class="j363-filter-row"><select id="j363ReceiptFilter" aria-label="Receipt status"><option value="all">All receipts</option><option value="draft">Drafts</option><option value="posted">Posted</option></select><span id="j363ReceiptCount" role="status"></span></div>${state.purchases.map(p=>`<div class="cartline" data-j363-receipt="${html(p.status)}"><div><b>${html(state.suppliers.find(s=>s.id===p.supplier_id)?.name||'Supplier')}</b><br><span class="muted">${fmtDate(p.purchased_on)} · ${html(p.invoice_no||'No invoice')} · ${peso(p.total_cost)}</span></div><div class="actions"><span class="tag ${p.status==='posted'?'ok':'warn'}">${p.status}</span><button class="btn outline small" data-purchase="${p.id}" aria-pressed="${String(selected?.id===p.id)}">View</button></div></div>`).join('')||empty('No receipts yet','Create a draft to get started.')}</section></div>`}
function comparePage(){const {groups,excluded}=supplierGroups884(state.products,state.purchases,state.purchaseItems,state.suppliers);return `<div class="notice comparison-note869">Recorded unit costs, not live quotations. Compare matching product variants. ${excluded?html(excluded)+' invalid or duplicate posted lines excluded.':''}</div><section class="panel op382-comparison signature-comparison951" data-op-workspace><div class="sectiontop"><h2>Supplier cost comparisons</h2><span class="tag">${groups.length} tracked products</span></div><div class="op382-filter"><input data-op-query type="search" aria-label="Search supplier comparisons" placeholder="Find product or supplier"><span data-op-count role="status"></span></div><div class="op382-cost-grid">${groups.map(({product,items})=>{const {current,lowest:best,ordered,change,earlier}=supplierComparisonEvidence(items);return `<article class="op382-cost-card" data-op-entry="${html([product.name,...items.map(x=>x.supplier)].join(' '))}"><div class="sectiontop"><div class="operational-identity852"><span class="operational-photo852">${photo(product,'small')}</span><div><b>${html(product.name)}</b><div class="muted">Last recorded: ${fmtDate(current.date)}</div></div></div><div class="right"><b>${peso(current.price)}/piece</b><div class="muted">${ordered?'Latest purchase':'Same-day order unverified'}</div></div></div><div class="sectiontop"><span class="muted">Lowest recorded: <b>${html(best.supplier)}</b> (${peso(best.price)}/piece) · ${fmtDate(best.date)}</span><span class="tag ${change!==null&&change>0?'warn':'ok'}">${!ordered?'Same-day timing incomplete':change===null?'No earlier same-supplier cost':(change>0?'+':'')+change.toFixed(1)+'% vs '+fmtDate(earlier.date)+' · same supplier'}</span></div><div class="aura-cost-bars996" aria-label="Recorded unit cost comparison">${[[ordered?'Latest':'One of latest date',current.price],['Lowest recorded',best.price]].map(([label,cost])=>`<div><span>${html(label)}</span><strong>${peso(cost)}/unit</strong><span class="aura-cost-track996" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,Number(cost)/Math.max(Number(current.price),Number(best.price),0.01)*100))}%"></i></span></div>`).join('')}</div><details><summary>${items.length} posted receipts</summary>${items.slice(0,20).map(x=>`<div class="op382-cost-history"><span>${html(x.supplier)} · ${fmtDate(x.date)}</span><b>${peso(x.price)}/unit</b><button type="button" class="btn outline small" data-cost-receipt="${html(x.purchaseId)}">Receipt</button></div>`).join('')}</details></article>`}).join('')||empty('No supplier history','Post at least one receipt to begin tracking purchase costs.')}</div></section>`}
function closingMarkup871(){if(!owner()||state.offline)return '';return '<section class="living-close871 panel"><div class="sectiontop"><h2>Daily closing preview</h2></div><p class="muted">Loaded recorded sales and refunds · Philippine date. Not a posted closing or verified GCash balance.</p><label>Business date<input id="closingDate871" type="date" value="'+manilaDay871(Date.now())+'"></label><div class="closing-metrics871" aria-live="polite">'+[['cash','Cash sales'],['gcash','GCash sales'],['other','Other payments'],['refunds','Refunds (all methods)']].map(([k,label])=>'<div><small>'+label+'</small><strong data-close871="'+k+'">—</strong></div>').join('')+'</div><p id="closingCount871" role="status"></p><details class="replay872"><summary>Store replay · Sales and refunds</summary><label>Show events<select id="replayFilter888"><option value="all">All</option><option value="cash">Cash sales</option><option value="gcash">GCash sales</option><option value="other">Other sales</option><option value="refunds">Refunds</option></select></label><p class="muted" data-replay-count872></p><div class="replay-list872" data-replay-list872></div></details><details><summary>Cash drawer calculator</summary><p class="muted">Enter actual opening float, other cash in and all cash paid out (including cash refunds). Refund method is not inferred from the original sale.</p><div class="closing-inputs871">'+[['opening','Opening float'],['extraIn','Other cash in'],['out','Cash paid out'],['counted','Actual cash counted']].map(([k,label])=>'<label>'+label+'<input type="number" min="0" step="0.01" inputmode="decimal" data-cash871="'+k+'" placeholder="0.00"></label>').join('')+'</div><output id="closingDifference871" aria-live="polite">Enter all four amounts, including zero.</output></details><details class="gcash-compare873"><summary>GCash settlement comparison</summary><p class="muted">Compare recorded GCash sales with the amount you independently confirmed from your receiving account. Include adjustments for fees, refunds or other transfers; this is not receipt verification.</p><div class="closing-inputs871"><label>Confirmed amount received<input id="gcashActual873" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00"></label><label>Net adjustments (± ₱)<input id="gcashAdjust873" type="number" step="0.01" value="0" inputmode="decimal"></label></div><output id="gcashCompare873" aria-live="polite">Enter confirmed amount.</output><button type="button" class="btn outline" id="fetchIncoming887">Check recorded incoming payments</button><p id="incomingEvidence887" role="status">Separate GCash records; not retail-sale verification. Older archived records may be absent.</p></details><details class="closing-review890"><summary>Owner closing review</summary><label><input type="checkbox" id="cashReviewed890"> I independently counted the cash drawer</label><label><input type="checkbox" id="gcashReviewed890"> I independently checked the receiving account</label><label>Review notes<textarea id="closingNotes890" maxlength="500" rows="3" placeholder="Differences or follow-up"></textarea></label><small>Review indicators only. No financial records are posted or modified.</small></details><button type="button" class="btn outline" id="exportClosing880">Download closing review</button><small class="muted">Local review copy only · not an official ledger or payment verification.</small></section>'}
function bindClosing871(){const date=$('#closingDate871');if(!date||!owner()||state.offline)return;const root=date.closest('.living-close871'),uid=state.user?.id;let selectedDay=date.value,incoming=null,readEpoch=0;const replayGate898=createReplayGate898();const current=()=>root.isConnected&&owner()&&!state.offline&&state.user?.id===uid;const update=()=>{if(!current())return;if(date.value!==selectedDay){selectedDay=date.value;incoming=null;readEpoch++;for(const el of root.querySelectorAll('[data-cash871],#gcashActual873,#closingNotes890'))el.value='';root.querySelector('#gcashAdjust873').value='0';root.querySelector('#cashReviewed890').checked=false;root.querySelector('#gcashReviewed890').checked=false;root.querySelector('#incomingEvidence887').textContent='Date changed. Check the receiving account for this date.';root.querySelector('#fetchIncoming887').disabled=false}const d=dailyPreview871(state.sales,state.refunds,date.value);for(const k of ['cash','gcash','other','refunds'])root.querySelector('[data-close871="'+k+'"]').textContent=date.value?peso(d[k]/100):'—';root.querySelector('#closingCount871').textContent=date.value?d.salesCount+' recorded sales · '+d.refundCount+' refunds'+(d.invalid?' · '+d.invalid+' invalid amounts excluded':''):'Choose a date.';const mode=root.querySelector('#replayFilter888').value;if(replayGate898.changed(date.value,mode)){const filtered=replayFilter888(state.sales,state.refunds,mode);const replay=mode==='all'?replay872(state.sales,state.refunds,date.value):replay872(filtered.sales,filtered.refunds,date.value);root.querySelector('[data-replay-count872]').textContent=replay.total?'Showing '+replay.events.length+' of '+replay.total+' recorded events':'No recorded events for this date';const list=root.querySelector('[data-replay-list872]');list.replaceChildren(...replay.events.map(event=>{const row=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small'),amount=document.createElement('b');row.className='replay-row872';name.textContent=event.kind+' · '+event.reference;detail.textContent=new Date(event.at).toLocaleTimeString('en-PH',{timeZone:'Asia/Manila',hour:'numeric',minute:'2-digit'})+(event.method?' · '+event.method:'');amount.textContent=(event.kind==='Refund'?'−':'')+peso(event.amount/100);info.append(name,detail);row.append(info,amount);return row}));}const amounts=Object.fromEntries([...root.querySelectorAll('[data-cash871]')].map(i=>[i.dataset.cash871,i.value]));const v=cashPreview871(d.cash,amounts);const gc=paymentComparison873(d.gcash,root.querySelector('#gcashActual873').value,root.querySelector('#gcashAdjust873').value);root.querySelector('#gcashCompare873').textContent=!date.value?'Choose a date.':gc?'Adjusted expected '+peso(gc.expected/100)+' · '+(gc.difference===0?'Amounts agree':(gc.difference>0?'Over by ':'Short by ')+peso(Math.abs(gc.difference)/100))+' · comparison only':'Enter confirmed amount and adjustments.';root.querySelector('#closingDifference871').textContent=!date.value?'Choose a date.':v?'Expected drawer: '+peso(v.expected/100)+' · '+(v.difference===0?'Balanced':(v.difference>0?'Over by ':'Short by ')+peso(Math.abs(v.difference)/100))+' (based on entered adjustments)':'Enter all four amounts, including zero.'};root.querySelector('#fetchIncoming887')?.addEventListener('click',async()=>{if(!current())return;const day=date.value,b=closingBounds886(day),button=root.querySelector('#fetchIncoming887'),out=root.querySelector('#incomingEvidence887');if(!b)return warn('Choose a valid date.');const epoch=++readEpoch;button.disabled=true;incoming=null;out.textContent='Checking retained incoming records…';try{const {data,error}=await db.from('gcash_transactions').select('id,amount_cents,occurred_at,verified,is_test').eq('is_test',false).eq('verified',true).gte('occurred_at',b.start).lt('occurred_at',b.end).order('occurred_at',{ascending:true}).limit(500);if(error)throw error;if(!current()||epoch!==readEpoch||date.value!==day)return;incoming=receivingEvidence887(data||[],day);out.textContent=incoming.count+' retained verified incoming record(s) · '+peso(incoming.cents/100)+(incoming.limited?' · first 500 only':'')+(incoming.invalid?' · '+incoming.invalid+' invalid/duplicate rows excluded':'')+'. Not matched to retail sales; archive coverage may be incomplete.'}catch{if(current()&&epoch===readEpoch)out.textContent='Incoming records unavailable. Independently check the receiving account.'}finally{if(current()&&epoch===readEpoch)button.disabled=false}});root.querySelector('#exportClosing880')?.addEventListener('click',()=>{if(!owner()||state.offline||!root.isConnected)return;const d=dailyPreview871(state.sales,state.refunds,date.value),amounts=Object.fromEntries([...root.querySelectorAll('[data-cash871]')].map(i=>[i.dataset.cash871,i.value])),v=closingSnapshot880(date.value,d,cashPreview871(d.cash,amounts),paymentComparison873(d.gcash,root.querySelector('#gcashActual873').value,root.querySelector('#gcashAdjust873').value));if(!v)return warn('Choose a valid business date.');const review=closingReview890(v,{cashReviewed:root.querySelector('#cashReviewed890').checked,gcashReviewed:root.querySelector('#gcashReviewed890').checked,notes:root.querySelector('#closingNotes890').value,incoming});const u=URL.createObjectURL(new Blob([JSON.stringify(review,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='closing-review-'+date.value+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)});root.addEventListener('input',event=>{if(event.target.matches('[data-cash871]'))root.querySelector('#cashReviewed890').checked=false;if(event.target.matches('#gcashActual873,#gcashAdjust873'))root.querySelector('#gcashReviewed890').checked=false;update()});update()}
function salesPage(){const f=financials();return `<div class="op382-workspace op382-sales signature-report951">${operationMetrics([['Net revenue',peso(f.revenue),'good'],['Gross profit',f.grossComplete===false?'Not verified':peso(f.gross),f.grossComplete!==false&&f.gross>=0?'good':'caution'],['Completed transactions',state.sales.length],['Gross margin',f.grossComplete!==false&&f.revenue?(f.gross/f.revenue*100).toFixed(1)+'%':'—']])}<section class="panel op382-revenue register-desk860"><div class="sectiontop"><h2>Sales breakdown</h2></div><div class="op382-finance-line"><span>Gross sales</span><b>${peso(f.grossSales)}</b></div><div class="op382-finance-line"><span>Refunds</span><b>${peso(f.refunded)}</b></div><div class="op382-finance-line op382-net"><span>Net revenue</span><b>${peso(f.revenue)}</b></div></section><section class="panel op382-sales-ledger"><div class="sectiontop"><h2>Sales ledger</h2></div>${salesFilterMarkup()}${salesTable(state.sales)}</section>${closingMarkup871()}</div>`}
function salesFilterMarkup(){return '<div class="j363-filter-row"><input id="j363SaleSearch" type="search" placeholder="Transaction number" aria-label="Find transaction"><select id="j363SaleFilter" aria-label="Refund status"><option value="all">All sales</option><option value="refunded">With refunds</option><option value="not-refunded">No refund</option></select><span id="j363SaleCount" role="status"></span></div>'}
function salesTable(list){const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}),labelFormat=new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',weekday:'short',month:'short',day:'numeric',year:'numeric'}),dateOf=x=>{const d=new Date(x.created_at);return x.created_at&&Number.isFinite(d.getTime())?d:null;};const ordered=[...list].sort((x,y)=>(dateOf(y)?.getTime()??-Infinity)-(dateOf(x)?.getTime()??-Infinity));let prior=null;return ordered.length?`<div class="sales-grid aura-sales-journal998">${ordered.map(s=>{const date=dateOf(s),day=date?dayFormat.format(date):'unknown';const heading=day!==prior?`<h3 class="aura-day-heading998" data-aura-day998="${html(day)}">${date?html(labelFormat.format(date)):'Date not recorded'}</h3>`:'';prior=day;
  const refunded=refundedOnSale(s.id),remaining=Number(s.total)-refunded;
  return `${heading}<article class="sale-card" data-aura-sale-day998="${html(day)}" data-j363-sale="${html(s.transaction_no+' '+s.payment_method)}" data-refunded="${refunded>0?'true':'false'}"><div class="sale-card-top"><div><strong>${html(s.transaction_no)}</strong><span class="muted">${fmtDate(s.created_at)} · ${html(s.payment_method.toUpperCase())}</span></div><div class="sale-net" data-net-tone710="${remaining>0?'positive':'neutral'}">${peso(remaining)}<small>${refunded?'Net after refund':'Completed sale'}</small></div></div>
  ${refunded?`<span class="tag warn">Refunded ${peso(refunded)}</span>`:''}
  <div class="sale-card-actions"><button class="btn outline small" type="button" data-saledetail="${s.id}">View items</button>${remaining>0?`<button class="btn light small" type="button" data-refund="${s.id}">↩ Process refund</button>`:'<span class="tag">Fully refunded</span>'}</div></article>`}).join('')}</div>`:empty('No transactions','Recorded checkouts will appear here.');}
function saleDetails(saleId){
 const sale=state.sales.find(s=>s.id===saleId);if(!sale)return;
 const lines=state.saleItems.filter(l=>l.sale_id===saleId),refunds=state.refunds.filter(r=>r.sale_id===saleId);
 const present=value=>value!=null&&String(value).trim()!==''&&Number.isFinite(Number(value));
 const amount=value=>present(value)?peso(value):'Not recorded';
 const saleDate=value=>{const date=new Date(value);return value&&Number.isFinite(date.getTime())?new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}).format(date):'Date not recorded'};
 const net=present(sale.total)&&refunds.every(r=>present(r.amount))?amount(Number(sale.total)-refundedOnSale(saleId)):'Not recorded';
 const payment=String(sale.payment_method??'').trim()||'Payment method not recorded';
 const body=`<div class="luxe-transaction980"><p class="muted">${html(saleDate(sale.created_at))} · ${html(payment)} · Original total ${amount(sale.total)}</p>
 ${lines.map(l=>`<div class="cartline"><span>${html(productBy(l.product_id)?.name||'Product')}<br><small>${present(l.quantity)?html(l.quantity):'Quantity not recorded'} · ${amount(l.unit_price)} each</small></span><strong>${amount(l.line_total)}</strong></div>`).join('')||'<p class="muted">Item lines are not available in the loaded records.</p>'}
 <div class="total"><span>Net sale</span><span>${net}</span></div>
 ${refunds.length?`<h3>Refund history</h3>${refunds.map(r=>`<div class="subtle refund-history"><b>${amount(r.amount)} · ${html(saleDate(r.created_at))}</b><small>${html(r.reason)} · ${r.restock===true?'Stock returned':r.restock===false?'No restock':'Restock status not recorded'}</small></div>`).join('')}`:''}</div>`;
 luxeDialog980('Transaction '+(String(sale.transaction_no??'').trim()||'details'),body,focusWithinDialog);
}
function refundDialog(saleId){const sale=state.sales.find(s=>s.id===saleId);if(!sale)return;
 const lines=state.saleItems.filter(li=>li.sale_id===saleId).map(li=>({...li,available:li.quantity-state.refundItems.filter(x=>x.sale_item_id===li.id).reduce((a,b)=>a+b.quantity,0)})).filter(li=>li.available>0);
 if(!lines.length)return warn('No refundable items remain.');
 const modal=document.createElement('div');modal.className='modalcover';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.innerHTML=`<section class="modal refund-modal"><div class="sectiontop"><div><span class="eyebrow">AUDITED TRANSACTION ADJUSTMENT</span><h2>Process refund</h2></div><button type="button" class="btn outline small" id="closeRefund">Close ✕</button></div><p class="muted">${html(sale.transaction_no)} · Original ${peso(sale.total)} · Already refunded ${peso(refundedOnSale(saleId))}</p>
 <form id="refundForm" class="stack" style="margin-top:18px"><h3>Choose quantities to refund</h3>${lines.map(li=>`<div class="refund-line"><div>${photo(productBy(li.product_id),'small')}<div><b>${html(productBy(li.product_id)?.name||'Product')}</b><small>Remaining ${li.available} · ${peso(li.unit_price)} each</small></div></div><input type="number" inputmode="numeric" name="qty_${li.id}" data-refundquantity="${li.id}" min="0" max="${li.available}" step="1" value="0" aria-label="Quantity to refund for ${html(productBy(li.product_id)?.name||'item')}"/></div>`).join('')}
 <div class="refund-estimate"><span>Estimated refund</span><strong id="refundEstimate">₱0.00</strong></div><div class="field"><label>Reason for refund</label><textarea name="reason" maxlength="500" minlength="5" required placeholder="e.g. Wrong product / damaged goods"></textarea></div>
 <label class="checkrow"><input type="checkbox" name="restock" checked/> Return sellable items to inventory (uncheck if damaged or discarded)</label>${owner()?'':`<div class="field"><label>Owner refund approval code</label><input type="password" name="approval" autocomplete="off" required placeholder="Code provided by Owner"/><small class="hints">The Owner sets this in Team & access. Five wrong attempts trigger a 15-minute lock.</small></div>`}
 <div class="notice">Refund records are permanent. Completed sales are never rewritten. Confirm repayment to the customer separately (cash or GCash).</div><button class="btn" type="submit">Confirm and record refund</button></form></section>`;
 document.body.append(modal);const close=()=>modal.remove();modal.querySelector('#closeRefund').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close()});
 const collect=()=>lines.map(li=>({sale_item_id:li.id,quantity:Number(modal.querySelector(`[name="qty_${li.id}"]`)?.value||0)})).filter(x=>x.quantity>0);
 const update=()=>{const items=collect();modal.querySelector('#refundEstimate').textContent=peso(items.reduce((sum,x)=>sum+x.quantity*Number(lines.find(li=>li.id===x.sale_item_id).unit_price),0))};
 modal.querySelectorAll('[data-refundquantity]').forEach(x=>x.addEventListener('input',update));
 modal.querySelector('#refundForm').onsubmit=e=>{e.preventDefault();const f=form(e.currentTarget),items=collect();if(!items.length)return warn('Choose a quantity to refund.');if(items.some(x=>!Number.isInteger(x.quantity)||x.quantity<=0||x.quantity>lines.find(li=>li.id===x.sale_item_id).available))return warn('Invalid quantity');
 const amount=items.reduce((sum,x)=>sum+x.quantity*Number(lines.find(li=>li.id===x.sale_item_id).unit_price),0);if(!confirm('Record refund of '+peso(amount)+'? This cannot be undone.'))return;
 task(async()=>{const {data,error}=await db.rpc('process_sale_refund',{p_sale_id:saleId,p_items:items,p_reason:f.reason,p_owner_code:f.approval||'',p_restock:!!modal.querySelector('[name=restock]').checked});if(error)throw error;if(data?.success===false){const msg=data.code_error==='not_configured'?'Ask Owner to set the refund approval code first.':data.code_error==='locked'?'Too many wrong attempts. Try again after the 15-minute lock.':'Incorrect Owner refund code.';throw Error(msg)}close();warn('Refund of '+peso(data.amount)+' saved',true);await load()});};}

function transactionsPage(){return `<section class="panel signature-journal951"><div class="sectiontop"><h2>My sales & refunds</h2><span class="tag">Owner code required for refunds</span></div>${salesFilterMarkup()}${salesTable(state.sales)}</section>`}

function norm(t){return String(t||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function editDistance(a,b){if(a.length>70||b.length>70)return 999;const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const next=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=next}}return row[b.length]}
function withoutPack(value){
 const text=String(value||'');
 return norm(text.replace(extractPack(text),' '));
}
const searchSynonyms={bigas:'rice',harina:'flour',sorbetes:'icecream',icecream:'icecream',asukal:'sugar',itlog:'egg',eggs:'egg',gatas:'milk',mantika:'oil',tinapay:'bread',kape:'coffee',suka:'vinegar',soda:'softdrink',softdrinks:'softdrink',softdrink:'softdrink',pop:'softdrink',choco:'chocolate',choc:'chocolate',biscuit:'cookies',biscuits:'cookies',cookie:'cookies',cookies:'cookies',sachet:'sachets',sachets:'sachets',powdered:'powder',powder:'powder',litre:'liter',litres:'liter',liter:'liter'};
function searchTerms(v){return String(v||'').replace(/\bice[ -]?cream\b/gi,'icecream').split(' ').filter(Boolean).map(t=>searchSynonyms[t]??t).filter(Boolean)}
function scoreProduct(p,q){return catalogSearchScore(p,q);}

function smartSearch(search,products=state.products,limit=20){
 const q=String(search||'').trim();return products.filter(p=>p.active!==false)
  .map(p=>({p,score:scoreProduct(p,q)})).filter(x=>!q||x.score>0)
  .sort((a,b)=>b.score-a.score||a.p.name.localeCompare(b.p.name)).slice(0,limit).map(x=>x.p);
}
function searchProducts(){const q=state.search.trim();if(!q)return [];const products=bestCatalogDisplay(state.products),intent=state.page==='lookup'?parseCatalogIntent(q):null;if(intent){const active=products.filter(p=>p.active!==false&&!p.merged_into);if(intent.kind==='missing_photo'){const saved=new Set(state.productPhotos.map(p=>p.product_id));return active.filter(p=>!p.image_url&&!saved.has(p.id)&&!locallySavedPhoto(p)?.image_url).slice(0,100)}const eligible=active.filter(p=>matchesPrice(p.selling_price,intent));return intent.term?smartSearch(intent.term,eligible,100):eligible.sort((x,y)=>Number(x.selling_price)-Number(y.selling_price)).slice(0,100)}const exact=smartSearch(state.search,products,9);return exact.length?exact:contextualQuery(q)!==q?smartSearch(contextualQuery(q),products,9):[];}
// Legacy community-sourced product photos are hidden until a retailer match is verified.
const deprecatedFactsPhoto = value => {
 try{return /^(?:images|static)\.open(?:food|products|beauty|petfood)facts\.org$/i.test(new URL(value).hostname)}
 catch{return false}
};
const untrustworthyCatalogPhoto = value => /^https:\/\/(?:encrypted-tbn\d+\.gstatic\.com|www\.google\.com\/aclk)/i.test(String(value||''));
// Google Images' Share command copies a results-page URL, not an image file.
// Detect the link before storing it as an <img> source.
const googleImagesSharePage = value => /^https:\/\/(?:share\.google(?:\/|$)|(?:www\.)?google\.[a-z.]+\/(?:imgres|url)(?:[/?#]|$))/i.test(String(value||''));
const catalogImageChecks=new Map();
const imageIssue=url=>catalogImageChecks.get(url)?.issue;
const photoNeedsRetailer = product => !product?.image_url_locked&&(!product?.image_url || ((catalogRepairPriority(revisedPhotoUrl(product.image_url,product))&&photoJournal.get(revisedPhotoUrl(product.image_url,product))?.status==='owner-review')||(!photoJournal.get(revisedPhotoUrl(product.image_url,product))?.kind&&(deprecatedFactsPhoto(product.image_url)||untrustworthyCatalogPhoto(product.image_url)||['low-resolution','blank-image','unavailable'].includes(imageIssue(revisedPhotoUrl(product.image_url,product)))))));
const displayCatalogPhotoUrl = value => safeReferenceUrl(value); // Existing source-backed catalog photos remain visible while better images are verified.
function ownerPhotoBackupUrl(p){
 if(isImmutableCatalogAsset(p?.image_url))return '';
 const path=matchingStoredPhotoPath(p);
 if(!path||!db)return '';
 try{return db.storage.from('catalog-product-photos').getPublicUrl(path).data.publicUrl||''}catch{return ''}
}
function backupForPhotoSource(url){
 const p=state.products.find(item=>revisedPhotoUrl(item.image_url,item)===url&&matchingStoredPhotoPath(item));
 return ownerPhotoBackupUrl(p);
}
function photo(p,size='medium'){const chosen=selectedApprovedPhoto(p);return strictCatalogMarkup(p,chosen.url,chosen.backup||'',size,Boolean(chosen.id));}
function photoGallery(product){
 const rows=state.productPhotos;
 if(galleryIndex598.rows!==rows||galleryIndex598.length!==rows.length){
  const map=new Map(),bucket=db.storage.from('catalog-product-photos');
  for(const x of rows){let group=map.get(x.product_id);if(!group)map.set(x.product_id,group=[]);group.push({id:x.id,url:bucket.getPublicUrl(x.storage_path).data.publicUrl,angle:x.angle,primary:x.is_primary});}
  for(const group of map.values())group.sort((a,b)=>Number(b.primary)-Number(a.primary));
  galleryIndex598={rows,length:rows.length,map};
 }
 return galleryIndex598.map.get(product.id)||[];
}
function selectedApprovedPhoto(product,activePhotoId=state.activeProductPhoto){
 const photos=photoGallery(product);
 const reviewed=markedRepair(product,basePhotoUrl(product.image_url));
 if(reviewed?.reviewed595&&!photos.some(x=>x.id===activePhotoId))return {url:revisedPhotoUrl(product.image_url,product),backup:'',angle:'front'};
 if(product.image_url_locked&&displayCatalogPhotoUrl(product.image_url)&&!photos.some(x=>x.id===activePhotoId))return {url:revisedPhotoUrl(displayCatalogPhotoUrl(product.image_url),product),backup:ownerPhotoBackupUrl(product),angle:'front'};
 const chosen=photos.find(x=>x.id===activePhotoId)||photos.find(x=>x.primary)||photos.find(x=>x.angle==='front')||photos[0];
 if(chosen)return {...chosen,url:revisedPhotoUrl(chosen.url,product)};
 const source=displayCatalogPhotoUrl(product.image_url)||(!product.image_url_locked?locallySavedPhoto(product)?.image_url||'':'');
 return {url:revisedPhotoUrl(source,product),backup:ownerPhotoBackupUrl(product),angle:'front'};
}
function ownerCatalogPhotoEvidence(p){
 // Use the normal primary selection, not an open dialog's temporary angle or an older thumbnail.
 const primary=selectedApprovedPhoto(p,null),url=primary.url,source=basePhotoUrl(url);
 const record=url?photoJournal.get(url):null;
 const intentionalRoyal=royalMiniReviewedDisplayPath(p,source,Boolean(primary.id));
 const royalFailed=intentionalRoyal&&failedRestoredPhotosV568.get(p.id+'|'+url)?.has(new URL(intentionalRoyal,location.origin).href);
 const issue=Boolean((photoKnownWrong981(p,source)&&(!intentionalRoyal||royalFailed))||reportedLidLoss952(p,source)||record?.status==='owner-review'||record?.status==='failed');
 const protectedPhoto=Boolean(p.image_url_locked||markedRepair(p,source)?.locked||isImmutableCatalogAsset(source));
 // A fallback that has not loaded is not a verified image.
 return {protected:protectedPhoto,issue,checked:!issue&&Boolean(qcVerifiedRecord(record))};
}

function productShowcasePalette(p){const c=String(p?.category||'').toLowerCase();return /drink|beverage|water/.test(c)?'aqua':/coffee|tea/.test(c)?'sand':/baby|personal|health/.test(c)?'lilac':/snack|biscuit|sweet/.test(c)?'peach':/ingredient|rice|flour/.test(c)?'sage':'neutral'}
function approvalPhotoStage(product){
 const pics=photoGallery(product),chosen=selectedApprovedPhoto(product),held=cokeZeroPhotoHold1047(product,chosen.url,Boolean(chosen.id));
 const stage=strictCatalogMarkup(product,chosen.url,chosen.backup||'','hero studio-cutout',Boolean(chosen.id));
 return `<div class="product-display-stage studio-stage j361-showcase" data-palette="${productShowcasePalette(product)}" data-immersive-tone750="${immersiveTone750(categoryOf(product))}">${stage}${held?'':'<button type="button" class="j361-showcase-zoom" aria-label="View full product photo" title="View full product photo">'+uiIcon('image')+'</button>'}</div>${chosen.url&&!held?'<button type="button" class="btn light j363-orbit-open cinematic-orbit800">'+uiIcon('image')+'<span>Explore product views</span><span aria-hidden="true">↗</span></button>':''}${pics.length>1?`<div class="product-angles" aria-label="Product photo views">${pics.map(x=>`<button type="button" class="photo-angle ${chosen.id===x.id?'active':''}" data-productphoto="${x.id}" title="${html(x.angle)} view" aria-label="Show ${html(x.angle)} view"><img src="${html(x.url)}" loading="lazy" alt=""/><span>${html(x.angle)}</span></button>`).join('')}</div>`:''}`;
}
function priceFreshness(ref){
 if(!ref)return {name:'Price unavailable',kind:'missing'};
 const source=String(ref.source||'').toLowerCase();const at=Date.parse(ref.date||'');
 if(!at||at>Date.now())return {name:'Undated · verify before estimating',kind:'unknown'};
 const age=Math.floor((Date.now()-at)/86400000);
 if(age<=30)return {name:'Recent · '+age+' days old',kind:'recent'};
 if(age<=90)return {name:'Check price · '+age+' days old',kind:'aging'};
 return {name:'Outdated · '+age+' days old',kind:'stale'};
}
function priceFreshnessTag(ref){const f=priceFreshness(ref);return `<span class="price-freshness ${f.kind}">${html(f.name)}</span>`;}
const PRODUCT_CUTOUT_CACHE='johairahs-verified-product-cutouts-v575';
async function invalidateOwnerPhoto(product,nextUrl){
 const old=basePhotoUrl(product?.image_url),next=basePhotoUrl(nextUrl),urls=[...new Set([old,next].filter(Boolean))];
 const account=state.user?.id,oldRevision=revisedPhotoUrl(product?.image_url,product);for(const key of [...photoJournal.keys()])if(key===oldRevision&&sourceProductIds(key).every(id=>id===product.id)){photoJournal.delete(key);if(account)await photoDB.clearSource(account,key)}
 for(const url of urls){
  for(const key of [...state.cutoutCache.keys()])if(basePhotoUrl(key)===url){const visual=state.cutoutCache.get(key);state.cutoutCache.delete(key);catalogPreviewKinds.delete(visual);if(String(visual).startsWith('blob:'))URL.revokeObjectURL(visual);}
  for(const map of [catalogImageChecks,cutoutRetryAt,cutoutRetryCount])for(const key of [...map.keys()])if(basePhotoUrl(key)===url)map.delete(key);
  for(const key of [...offlineCutoutMisses])if(basePhotoUrl(key)===url)offlineCutoutMisses.delete(key);
 }
 try{for(const name of await caches.keys()){if(name==='johairahs-product-images-v81'){const c=await caches.open(name);for(const url of urls)await c.delete(url,{ignoreVary:true});}
  else if(name.startsWith('johairahs-verified-product-cutouts-')&&oldRevision&&sourceProductIds(oldRevision).every(id=>id===product.id)){const c=await caches.open(name);for(const req of await c.keys()){let target='';try{target=decodeURIComponent(new URL(req.url).pathname.split('/').pop())}catch{}if(target===oldRevision)await c.delete(req);}}
 }}catch{}
 window.dispatchEvent(new CustomEvent('jhb-photo-replaced',{detail:{productId:product.id}}));
 navigator.serviceWorker?.controller?.postMessage({type:'JHB_INVALIDATE_CATALOG_PHOTO_V177',urls});
}
function productCutoutCacheKey(url){
 // New integrity namespace: do not revive masks from pre-V523 releases.
 return new Request(location.origin+'/__integrity_product_cutout_v575__/'+encodeURIComponent(url));
}
function catalogPhotoName(url){
 const raw=basePhotoUrl(url),matching=state.products.filter(p=>basePhotoUrl(p.image_url||'')===raw);
 if(matching.length===1)return String(matching[0].name||'');
 const img=[...document.querySelectorAll(cutoutSelector)].find(n=>(n.dataset.cutoutSource||n.getAttribute('src'))===url);
 return String(img?.dataset.productName||img?.dataset.publicName||'')
}
async function findPersistedCatalogCutout(url){
 if(catalogSourceLocked(url)||requiresOriginalPhoto(basePhotoUrl(url))||catalogProductForSource(url)&&!qcVerifiedRecord(photoJournal.get(url)))return '';
 const uid=state.user?.id,epoch=authRefreshVersion,current=()=>state.user?.id===uid&&authRefreshVersion===epoch;
 try{
  const storage=await caches.open(PRODUCT_CUTOUT_CACHE),key=productCutoutCacheKey(url),cached=await readLocalPreview(storage,url);
  if(cached){let kind=cached.headers.get('X-JHB-Photo-Kind')||photoJournal.get(url)?.kind;if(!['transparent','preserved'].includes(kind)){const alpha=await photoBlobAlphaKind(await cached.clone().blob());if(alpha==='invalid'){await storage.delete(key);return ''}kind=alpha==='transparent'?'transparent':'preserved';}
   if(!current())return '';if(!photoJournal.has(url))await savePhotoRecord(uid,url,{status:'prior-preview',issue:'owner-review',kind,reason:'Prior accepted preview; source comparison not recorded',at:Date.now()},current);
   if(!current())return '';if(photoLocalRoute){const visual=key.url;catalogPreviewKinds.set(visual,kind);return visual}return makeCatalogPreview(await cached.blob(),kind);
  }
 }catch{}
 try{const blob=await photoDB.fallback(photoKey(uid,url+'|clean-locked')).catch(()=>null)||await photoDB.fallback(photoKey(uid,url+'|preview-v575'));if(blob&&current()){const alpha=await photoBlobAlphaKind(blob);if(alpha!=='invalid'&&(!catalogProductForSource(url)||alpha==='transparent')&&current()){const kind=alpha==='transparent'?'transparent':'preserved',stored=await storePersistedCatalogCutout(url,blob,kind,uid);if(!current())return '';const visual=stored==='cache'&&photoLocalRoute?productCutoutCacheKey(url).url:makeCatalogPreview(blob,kind);catalogPreviewKinds.set(visual,kind);return visual}}}catch{}
 return '';
}
window.JohairahCachedPhoto=async url=>{const uid=state.user?.id,epoch=authRefreshVersion;if(!uid)return '';const visual=usableCatalogPreview(url)||await findPersistedCatalogCutout(url);if(!visual)return '';if(uid!==state.user?.id||epoch!==authRefreshVersion){if(!state.cutoutCache.has(url)){catalogPreviewKinds.delete(visual);if(visual.startsWith('blob:'))URL.revokeObjectURL(visual)}return '';}rememberCatalogPreview(url,visual);return visual;};
async function storePersistedCatalogCutout(url,blob,kind,uid){
 if(blob?.type!=='image/png'||blob.size>3_000_000)return false;
 try{const storage=await caches.open(PRODUCT_CUTOUT_CACHE);
  await storage.put(productCutoutCacheKey(url),new Response(blob,{headers:{'Content-Type':'image/png','X-JHB-Photo-Integrity':'v575-source-compared','X-JHB-Photo-Kind':kind,'Cache-Control':'public, max-age=2592000'}}));
  try{const q=await navigator.storage?.estimate?.();if(q?.quota&&(q.usage||0)+blob.size<q.quota*.7)await photoDB.saveFallback(photoKey(uid,url+'|preview-v575'),blob)}catch{}return 'cache';
 }catch{try{await photoDB.saveFallback(photoKey(uid,url+'|preview-v575'),blob);return 'indexeddb'}catch{return 'none'}}
}
const cutoutPending=new Set(),cutoutRetryAt=new Map(),cutoutRetryCount=new Map();
const cutoutProxyHosts=new Set([
 'encrypted-tbn0.gstatic.com','down-ph.img.susercontent.com','down-vn.img.susercontent.com','images.openfoodfacts.org',
 'images.openproductsfacts.org','images.openbeautyfacts.org','images.openpetfoodfacts.org',
 'cdn.store-assets.com','store.iloilosupermart.com','media.staluciagrocers.com',
 'ph-live-01.slatic.net','assets.unileversolutions.com','www.milo.com.ph',
 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com',
 'www.rosepharmacy.com','images.freshop.ncrcloud.com','aice.co.id','cdn.buldak.com','primomart.ph','ever.ph','png.pngtree.com','sukigrocer.com','shopsuki.ph','admin.merrymartwholesale.com'
]);
// Immutable owner picture copy. The URL entered by the owner is never
// replaced by a recovered or AI-suggested image. Backup failures are explicit.
async function saveOwnerPhotoBackup(product,url,revision,kind='manual'){
 if(!owner()||!db||!state.user?.id||state.offline||!navigator.onLine||!url||!revision)return '';
 const uid=state.user.id,epoch=authRefreshVersion;
 let parsed;try{parsed=new URL(url);if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port)return ''}catch{return ''}
 const fresh=async(candidate)=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
  try{const res=await fetch(candidate,{cache:'reload',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
   const type=(res.headers.get('content-type')||'').split(';')[0].toLowerCase();
   if(!res.ok||!['image/jpeg','image/png','image/webp'].includes(type)||Number(res.headers.get('content-length')||0)>3800000)return null;
   const blob=await res.blob();return blob.size&&blob.size<=3800000?blob:null;
  }catch{return null}finally{clearTimeout(timer)}
 };
 try{
  const proxy=cutoutProxyHosts.has(parsed.hostname)?'/api/image-proxy?url='+encodeURIComponent(url)+'&rev='+revision.replace(/-/g,''):'';
  const blob=(proxy?await fresh(proxy):null)||await fresh(url);
  if(!blob||uid!==state.user?.id||epoch!==authRefreshVersion||!owner())return '';
  const prepared=kind==='auto'?await prepareProductPhoto(blob,{removeBackground:false,maxDimension:640}):await prepareProductPhoto(blob,{removeBackground:false,maxDimension:960});
  if(!prepared?.blob||prepared.blob.size>(kind==='auto'?1000000:2000000)||uid!==state.user?.id||epoch!==authRefreshVersion||!owner())return '';
  const path=uid+'/'+product.id+'/'+(kind==='auto'?'auto-':'manual-')+revision+'.png';
  const {error}=await db.storage.from('catalog-product-photos').upload(path,prepared.blob,{contentType:'image/png',cacheControl:'31536000',upsert:false});
  return error?'':path;
 }catch{return ''}
}
async function removeOwnerPhotoBackup(path){
 if(!path||!owner()||!state.user?.id||!String(path).startsWith(state.user.id+'/')||!/\/(?:manual|auto)-[a-f0-9-]{36}\.png$/i.test(path))return;
 try{await db.storage.from('catalog-product-photos').remove([path])}catch{}
}
let ownerPhotoBackupBusy=false;const ownerPhotoBackupRetry=new Map();
async function warmOwnerPhotoBackup(){
 if(ownerPhotoBackupBusy||!owner()||!state.profile||state.offline||!navigator.onLine||navigator.connection?.saveData||state.busy||document.visibilityState!=='visible'||state.page==='gcash'||document.querySelector('dialog[open],.modalcover'))return;
 const eligible=x=>x.active!==false&&!x.merged_into&&!isImmutableCatalogAsset(x.image_url)&&displayCatalogPhotoUrl(x.image_url)&&(ownerPhotoBackupRetry.get(x.id)||0)<=Date.now();
 const p=state.products.find(x=>eligible(x)&&x.image_url_locked&&!matchingPhotoBackupPath(x))||state.products.find(x=>eligible(x)&&!x.image_url_locked&&!matchingAutoPhotoBackupPath(x));
 if(!p)return;ownerPhotoBackupBusy=true;ownerPhotoBackupRetry.set(p.id,Date.now()+15*60*1000);
 const uid=state.user?.id,epoch=authRefreshVersion,revision=crypto.randomUUID();let path='';
 try{
  path=await saveOwnerPhotoBackup(p,p.image_url,revision,p.image_url_locked?'manual':'auto');
  if(!path)return;
  if(uid!==state.user?.id||epoch!==authRefreshVersion||!owner()){return}
  const latest=state.products.find(x=>x.id===p.id);
  if(!latest||latest.image_url!==p.image_url||latest.image_url_locked!==p.image_url_locked||latest.photo_revision!==p.photo_revision||matchingStoredPhotoPath(latest)){await removeOwnerPhotoBackup(path);return;}
  let q;
  if(p.image_url_locked){
   q=db.from('products').update({photo_revision:revision,image_backup_path:path}).eq('id',p.id).eq('image_url',p.image_url).eq('image_url_locked',true).is('image_backup_path',null);
   q=p.photo_revision?q.eq('photo_revision',p.photo_revision):q.is('photo_revision',null);
  }else{
   q=db.from('products').update({auto_image_backup_path:path,auto_image_backup_source:p.image_url,auto_image_backup_revision:revision}).eq('id',p.id).eq('image_url',p.image_url).eq('image_url_locked',false).is('auto_image_backup_path',null);
  }
  const {data,error}=await q.select('id,photo_revision,image_backup_path,auto_image_backup_path,auto_image_backup_source,auto_image_backup_revision,updated_at').maybeSingle();
  if(error||!data){await removeOwnerPhotoBackup(path);return}
  if(uid===state.user?.id&&epoch===authRefreshVersion){state.products=state.products.map(x=>x.id===p.id&&x.image_url===p.image_url?{...x,...data}:x);persistApprovedCache();deferCatalogRender();}
 }catch{if(path&&uid===state.user?.id)await removeOwnerPhotoBackup(path)}finally{ownerPhotoBackupBusy=false}
}
setInterval(()=>{void warmOwnerPhotoBackup()},30000);
async function tryRemoteProductCutout(ref,panel,{revalidate=false,force=false,manual=false,stage=()=>{}}={}){
 const repairActivity=()=>manual?manualRepairAllowed():photoActivity();
 if(!ref)return;
 const url=String(ref.image_url||ref.image_front_small_url||'');
 if(catalogSourceLocked(url))return;
 const catalogProduct=catalogProductForSource(url),isCatalog=Boolean(catalogProduct),marked=markedRepair(catalogProduct,basePhotoUrl(url));if(photoKnownWrong981(catalogProduct,url)||reportedLidLoss952(catalogProduct,url)||catalogProduct?.image_url_locked||marked?.locked)return;if(photoReport981(catalogProduct)==='repair'&&!manual){void repairReportedPhoto981(catalogProduct,url);return;}if(marked?.asset||marked?.status==='source-mismatch'||photoMismatch600(catalogProduct,basePhotoUrl(url)))return;if(catalogProduct&&inspectedCatalogAsset(catalogProduct,url)&&!qcReadyPreview(url))return;
 revalidate=force||revalidate||(isCatalog&&qcNeedsReview(url));
 if(!/^https:\/\/[^\s]+$/i.test(url)||cutoutPending.has(url)||requiresOriginalPhoto(basePhotoUrl(url)))return;
 const detail=panel?.querySelector('.product-display-stage img'),account=state.user?.id,epoch=authRefreshVersion;
 const show=visual=>{if(!visual||isCatalog&&!qcVerifiedRecord(photoJournal.get(url)))return;if(state.user?.id!==account||authRefreshVersion!==epoch){catalogPreviewKinds.delete(visual);if(String(visual).startsWith('blob:'))URL.revokeObjectURL(visual);return;}rememberCatalogPreview(url,visual);if(detail?.isConnected&&(detail.dataset.cutoutSource||detail.dataset.publicUrl||detail.getAttribute('src'))===url&&(!isCatalog||strictCatalogVisual(productBy(catalogProduct.id)||catalogProduct,url,detail.dataset.photoBackup,detail.dataset.photoManual==='1')===visual)){if(detail.src!==visual)detail.src=visual;detail.classList.add('photo-cutout-applied');detail.classList.toggle('photo-crop-only',catalogPreviewKinds.get(visual)!=='transparent');detail.classList.toggle('photo-targeted-repair',Boolean(catalogRepairProfile(url)));}};
 if(!revalidate&&usableCatalogPreview(url)){show(usableCatalogPreview(url));return}
 if(!revalidate&&(cutoutRetryAt.get(url)||0)>Date.now()&&!photoJournal.get(url)?.kind)return;
 cutoutPending.add(url);
 try{
  const saved=isCatalog&&qcVerifiedRecord(photoJournal.get(url))||!revalidate?await findPersistedCatalogCutout(url):'';
  if(saved){show(saved);return}
  if(isCatalog&&qcVerifiedRecord(photoJournal.get(url))&&!revalidate){offlineCutoutMisses.add(url);if(state.offline||!navigator.onLine)return;revalidate=true;}
  if(state.offline||!navigator.onLine||!repairActivity())return;
  const current=()=>state.user?.id===account&&authRefreshVersion===epoch;
  if(!revalidate&&!repairDue(photoJournal.get(url))&&!photoJournal.get(url)?.kind)return;
  const productId=sourceProductIds(url)[0];
  if(isCatalog&&productId&&qcVerifiedRecord(photoJournal.get(url))){const locked=await restoreCloudPreview(db,productId,url+'|edge-clean-v597',()=>current()&&repairActivity())||await restoreCloudPreview(db,productId,url+'|clean-locked',()=>current()&&repairActivity())||await restoreCloudPreview(db,productId,url+'|local-pixel-v575',()=>current()&&repairActivity());if(locked&&current()&&await validCutoutBlob(locked)&&await photoBlobAlphaKind(locked)==='transparent'){const stored=await storePersistedCatalogCutout(url,locked,'transparent',account);if(!current())return;await savePhotoRecord(account,url,{...photoJournal.get(url),cleanLock:true,stored,at:Date.now()},current);show(makeCatalogPreview(locked,'transparent'));return;}if(!current())return;}
  // A certified preview is never sent through segmentation again, even when its local cache is missing.
  if(isCatalog&&qcVerifiedRecord(photoJournal.get(url))){offlineCutoutMisses.add(url);return;}
  if(productId&&!force&&!isCatalog&&!revalidate){let localCloud=false;let cloud=await restoreCloudPreview(db,productId,isCatalog?url+'|qc-v575':url,()=>current()&&repairActivity());if(!cloud&&isCatalog){cloud=await restoreCloudPreview(db,productId,url+'|local-pixel-v575',()=>current()&&repairActivity());localCloud=Boolean(cloud);}if(cloud&&current()&&await photoBlobAlphaKind(cloud)==='transparent'){const stored=await storePersistedCatalogCutout(url,cloud,'transparent',account);if(!current())return;const visual=stored==='cache'&&photoLocalRoute?productCutoutCacheKey(url).url:makeCatalogPreview(cloud,'transparent');catalogPreviewKinds.set(visual,'transparent');await savePhotoRecord(account,url,{status:'ready',issue:'ok',kind:'transparent',stored,cloud:'restored',pipeline:isCatalog?566:555,repairVersion:isCatalog?597:undefined,geminiStatus:isCatalog?(localCloud?'local-pixel-checked':'verified'):'local-only',reason:'Versioned owner backup restored; content hash matched',at:Date.now(),attempts:0},current);if(current()&&!catalogSourceLocked(url))show(visual);return;}}
  if(!current()||!repairActivity())return;
  stage('Retrieving original photograph');
  const rawUrl=basePhotoUrl(url),source=new URL(rawUrl);
  if(source.username||source.password||source.port)throw Error('Untrusted photo');
  const proxy=cutoutProxyHosts.has(source.hostname);
  const proxyUrl='/api/image-proxy?url='+encodeURIComponent(rawUrl)+(photoRevision(url)?'&rev='+encodeURIComponent(photoRevision(url)):'');
  const load=async(candidate,serverCutout=false)=>{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),serverCutout?8500:7500);
   try{
    const response=await fetch(candidate,{cache:photoRevision(url)?'reload':'default',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    const type=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
    if(!response.ok||!['image/jpeg','image/png','image/webp','image/avif'].includes(type)||Number(response.headers.get('content-length')||0)>3_800_000)return null;
    if(serverCutout&&(type!=='image/png'||!['transparent','normalized'].includes(response.headers.get('X-Product-Cutout'))))return null;
    const blob=await response.blob();return blob.size&&blob.size<=3_800_000?blob:null;
   }catch{return null}finally{clearTimeout(timer)}
  };
  const backup=backupForPhotoSource(url);
  const named=catalogPhotoName(url);
  const profile=catalogRepairProfile(rawUrl)||(/\b(?:water|bleach)\b/i.test(named)?'water':'');
  const context=packagingContext(catalogProduct||{name:named});if(marked?.issue==='white-packaging')context.pale=true;const sensitive=Boolean(profile)||context.pale||sensitivePhotoName(named);
  // V523: start from the unmodified source. No repeated segmentation,
  // exposure manipulation, AI-generated pixels or older proxy masks.
  const alternate=''; // Repair the actual approved source; never substitute another photo during background removal.
  const originalKey=photoKey(account,url+'|unmodified-source-v575');let original=await photoDB.original(originalKey).catch(()=>null);
  if(!original){original=(alternate?await load('/api/image-proxy?url='+encodeURIComponent(alternate))||await load(alternate):null)||await load(proxy?proxyUrl:rawUrl)||(proxy?await load(rawUrl):null)||(backup?await load(backup):null)||await photoDB.original(photoKey(account,url)).catch(()=>null);if(original&&current())await photoDB.saveOriginal(originalKey,original).catch(()=>{});}
  if(!current()||!repairActivity())return;
  let sourceReview=null,candidateReview=null,providerStatus='local-only',region=null;
  const qcActive=()=>current()&&repairActivity()&&!catalogSourceLocked(url)&&(!isCatalog||(()=>{const p=productBy(catalogProduct.id);return Boolean(p&&!p.image_url_locked&&!markedRepair(p,basePhotoUrl(url))?.locked&&!reportedLidLoss952(p,url)&&!photoKnownWrong981(p,url)&&revisedPhotoUrl(p.image_url,p)===url)})());
  const expectedLabel=isCatalog?qcIdentityLabel(url):'';
  const geminiAllowed=Boolean(alternate&&original&&isCatalog&&expectedLabel&&qcGeminiAllowed(account,alternate||rawUrl)); // Local source-preserving workflow does not spend Gemini quota.
  const fingerprint=original&&isCatalog?await repairFingerprint(original,expectedLabel):'';const previous=photoJournal.get(url);let detectedBarcode='';if(original&&isCatalog&&validGtin(catalogProduct?.barcode)&&typeof BarcodeDetector==='function'){let bitmap;try{bitmap=await createImageBitmap(original);const codes=await new BarcodeDetector().detect(bitmap);const hits=codes.map(c=>String(c.rawValue||'')).filter(validGtin);if(hits.length===1)detectedBarcode=hits[0];}catch{}finally{bitmap?.close?.();}if(detectedBarcode&&!barcodeEquivalent(detectedBarcode,catalogProduct.barcode))throw Error('Source barcode does not match approved product');}
  // Check old cached bytes without changing pixels. If genuinely clean, retain
  // and lock the exact photo; do not run any background-removal engine.
  const approvedRegion=isCatalog&&original&&legacyRepairMatch(catalogProduct)?await prepareMarkedCatalogSubject(original,context):null;
  const comparisonSource=approvedRegion||original;
  const matchesSource=async blob=>Boolean(blob&&await validCutoutBlob(blob)&&await photoBlobAlphaKind(blob)==='transparent'&&!(await inspectCatalogCandidate(blob,{allowGrouped:context.grouped||/ginisa/i.test(named)})).length&&(await compareCatalogCutout(comparisonSource,blob,context)).ok);
  if(isCatalog&&original&&qcActive()){
   const oldCloudKey=url+'|clean-locked';
   const candidates=[
    // An already-clean PNG is retained byte-for-byte, before any segmentation.
    ()=>original.type==='image/png'?original:null,
    ()=>photoDB.fallback(photoKey(account,url+'|clean-locked')).catch(()=>null),
    ()=>photoDB.fallback(photoKey(account,url+'|preview-v575')).catch(()=>null),
    async()=>{try{const cache=await caches.open('johairahs-verified-product-cutouts-v566');const response=await cache.match(location.origin+'/__integrity_product_cutout_v566__/'+encodeURIComponent(url));return response?.headers.get('X-JHB-Photo-Integrity')==='v566-source-preserved'?response.blob():null}catch{return null}},
    ()=>photoDB.fallback(photoKey(account,url+'|preview-v566')).catch(()=>null),
    ()=>productId?restoreCloudPreview(db,productId,oldCloudKey,qcActive):null,
    ()=>productId?restoreCloudPreview(db,productId,url+'|local-pixel-v575',qcActive):null,
    ()=>productId?restoreCloudPreview(db,productId,url+'|local-pixel-v574',qcActive):null,
    ()=>productId?restoreCloudPreview(db,productId,url+'|local-pixel-v573',qcActive):null,
   ];
   for(const retrieve of candidates){if(!qcActive())return;const blob=await retrieve();if(blob?.type!=='image/png'||!await matchesSource(blob))continue;if(!qcActive())return;
    const stored=await storePersistedCatalogCutout(url,blob,'transparent',account);if(!qcActive())return;
    await photoDB.saveFallback(photoKey(account,url+'|clean-locked'),blob).catch(()=>{});
    await savePhotoRecord(account,url,{pipeline:566,repairVersion:597,sourceQA:'passed',cleanLock:true,status:'ready',issue:'ok',kind:'transparent',stored,geminiStatus:'local-pixel-checked',lastForceResult:'retained',reason:'Existing clean cutout retained unchanged',attempts:0,at:Date.now()},current);
    show(makeCatalogPreview(blob,'transparent'));if(owner()&&productId&&qcActive())await saveCloudPreview(db,account,productId,oldCloudKey,blob,qcActive);return;
   }
  }
  const reuse=Boolean(!force&&fingerprint&&previous?.repairVersion===597&&previous.fingerprint===fingerprint);
  if(geminiAllowed&&qcActive()){if(reuse&&qcSourceSafe(previous.sourceReview)){sourceReview=previous.sourceReview;providerStatus='ok';}else{const response=await qcGemini(original,account,qcActive,'white',expectedLabel);providerStatus=response?.status||'unavailable';sourceReview=response?.result||null;}if(qcSourceSafe(sourceReview))region=await cropCatalogRegion(original,sourceReview);}
  if(!qcActive())return;
  let result=null,engine='source-pixel',reusedReport=null,subjectCropped=false,sourceQA=null;
  // Explicit repair always starts the full analyzer/CPU pipeline on original bytes.
  if(manual&&isCatalog&&original&&qcActive()){
   const upgraded=await processUploadedProductPhoto(original,catalogProduct,qcActive,{manual:true,stage,identity:url+'|'+fingerprint+'|manual-v597',contextOverride:context});
   if(upgraded.transparent&&qcActive()&&await matchesSource(upgraded.blob)){result=upgraded.blob;engine='V584 '+upgraded.reason;sourceQA=await compareCatalogCutout(comparisonSource,result,context);}
  }
  if(manual&&!qcActive())return;
  if(manual&&!result)stage('Trying source-aware and server fallbacks');
  if(reuse&&previous.candidateSaved&&Boolean(previous.regionUsed)===Boolean(region)&&(!region||JSON.stringify(previous.sourceReview?.box)===JSON.stringify(sourceReview?.box))){result=await photoDB.fallback(photoKey(account,url+'|candidate-v597')).catch(()=>null);if(result&&await validCutoutBlob(result)&&await photoBlobAlphaKind(result)==='transparent'&&!(await inspectCatalogCandidate(result)).length){engine=previous.engine||'cached candidate';reusedReport=previous.candidateReport||null;}else result=null;}
  if(!result&&isCatalog&&original&&!approvedRegion&&!region&&qcActive()){const white=await prepareWhiteStudioPhoto(original,context);if(await matchesSource(white)){result=white;engine='V596 adaptive white';sourceQA=await compareCatalogCutout(original,result,context);}}
  if(!result)result=original?await prepareProtectedCatalogPhoto(approvedRegion||region||original,{sensitive,profile:approvedRegion||region?'':catalogRepairProfile(rawUrl),allowArtwork:isCatalog&&!alternate&&!region&&!approvedRegion,productName:named,packGroup:context.grouped||/ginisa/i.test(named)}):null;
  if(isCatalog&&original&&result)sourceQA=await compareCatalogCutout(comparisonSource,result,context);
  if(sourceQA?.reason==='white-background-halo'&&qcActive()){const fixed=await prepareHaloCorrectedPhoto(comparisonSource,result,context);if(await matchesSource(fixed)){result=fixed;engine='V597 source-confirmed fringe repair';sourceQA=await compareCatalogCutout(comparisonSource,result,context);}}
  if(isCatalog&&original&&qcActive()&&!marked&&!sourceQA?.ok&&!context.pale&&context.solid&&!context.grouped){const rescue=await recoverStudioCatalogPhoto(comparisonSource,context);if(rescue){result=rescue;engine='studio-rescue';reusedReport=null;sourceQA=await compareCatalogCutout(comparisonSource,result,context);}}
  // The existing server-side processor is an independent candidate, not a trusted result.
  // It only runs after browser source processing fails and must pass the same original/alpha checks.
  if(isCatalog&&original&&proxy&&qcActive()&&(!sourceQA?.ok||!result||await photoBlobAlphaKind(result)!=='transparent'||(await inspectCatalogCandidate(result,{allowGrouped:context.grouped})).length)){
   const server=await load(proxyUrl+'&cutout=1',true);
   if(server&&qcActive()&&await matchesSource(server)){result=server;engine='server-source-checked';reusedReport=null;sourceQA=await compareCatalogCutout(comparisonSource,result,context);}
  }
  if((!manual||approvedRegion)&&isCatalog&&original&&qcActive()&&sourceReview?.identity!=='mismatch'&&(!sourceQA?.ok||!result||await photoBlobAlphaKind(result)!=='transparent'||(await inspectCatalogCandidate(result,{allowGrouped:protectedPhotoReport(result)?.grouped===true})).length||protectedPhotoReport(result)?.issue==='owner-review'||sourceReview?.issues?.includes('external-artwork')&&engine==='source-pixel'&&!reusedReport)){
   const solid=context.solid&&!context.grouped;const subject=await prepareCatalogSubject(approvedRegion||region||original,context);subjectCropped=Boolean(subject);
   const repaired=await repairCatalogNeural(subject||approvedRegion||region||original,url+'|'+expectedLabel+'|v576',qcActive,{solid,context,accept:async blob=>Boolean(await validCutoutBlob(blob)&&await photoBlobAlphaKind(blob)==='transparent'&&!(await inspectCatalogCandidate(blob,{allowGrouped:context.grouped})).length&&(await compareCatalogCutout(comparisonSource,blob,context)).ok)});
   if(repaired?.blob&&qcActive()){result=repaired.blob;engine=repaired.engine;reusedReport=null;sourceQA=await compareCatalogCutout(comparisonSource,result,context);}
  }
  if(!manual&&isCatalog&&original&&qcActive()&&(!result||!await matchesSource(result))){const upgraded=await processUploadedProductPhoto(original,catalogProduct,qcActive);if(upgraded.transparent&&qcActive()&&await matchesSource(upgraded.blob)){result=upgraded.blob;engine='V579 '+upgraded.reason;reusedReport=null;sourceQA=await compareCatalogCutout(comparisonSource,result,context);}}
  if(state.user?.id!==account||authRefreshVersion!==epoch||manual&&!qcActive())return;
  stage('Final quality check');
  if(result&&await validCutoutBlob(result)){
   const kind=await photoBlobAlphaKind(result);if(kind==='invalid')throw Error('Invalid photo preview');
   const resolved=kind==='transparent'?'transparent':'preserved',report=protectedPhotoReport(result)||reusedReport||(engine!=='source-pixel'?{issue:'ok',integrity:'worker-checked-mask',grouped:context.grouped,exteriorCleaned:subjectCropped,reason:'Product-aware neural mask passed source and alpha checks'}:{issue:'owner-review',reason:'Inspection report unavailable'});
   const localIssues=isCatalog?[...await inspectCatalogCandidate(result,{allowGrouped:protectedPhotoReport(result)?.grouped===true||context.grouped}),...(!sourceQA?.ok?[sourceQA?.reason||'source-comparison-required']:[])]:[];
   if(geminiAllowed&&providerStatus==='ok'&&resolved==='transparent'&&!localIssues.length&&qcActive()){const response=await qcGemini(result,account,qcActive,'dark',expectedLabel);providerStatus=response?.status||'unavailable';candidateReview=response?.result||null;}
   if(!qcActive())return;
   const sourceIssues=Array.isArray(sourceReview?.issues)?sourceReview.issues:[];
   const candidateIssues=Array.isArray(candidateReview?.issues)?candidateReview.issues:[];
   const verified=report.issue==='ok'&&resolved==='transparent'&&!localIssues.length&&qcSourceSafe(sourceReview)&&candidateReview?.identity==='match'&&catalogGeminiPass(candidateReview)&&(!sourceIssues.includes('external-artwork')||Boolean(region)||engine!=='source-pixel');
   const localPass=report.issue==='ok'&&resolved==='transparent'&&!localIssues.length&&(!isCatalog||(!alternate&&!region&&(engine!=='source-pixel'||['source-pixels-checked','source-profile-checked','legacy-alpha-checked'].includes(report.integrity))&&sourceReview?.identity!=='mismatch'&&candidateReview?.identity!=='mismatch'&&sourceIssues.every(x=>x==='external-artwork'&&report.exteriorCleaned)&&!candidateIssues.length)); // Same approved source, independent pixel and alpha checks; no cloud review required.
   if(isCatalog&&!verified&&!localPass){const old=photoJournal.get(url);if(qcVerifiedRecord(old)){await savePhotoRecord(account,url,{...old,repairVersion:597,lastForceResult:'retained',reason:'Previous checked image retained; stronger repair needs review',at:Date.now()},current);return;}const deferred=repairDeferred(providerStatus),attempts=Math.min(3,(old?.repairVersion===597?old.attempts||0:0)+(deferred?0:1)),nextAttempt=attempts>=3?null:repairRetryAt(providerStatus);let candidateSaved=false;if(fingerprint&&resolved==='transparent'&&!localIssues.length&&qcActive()&&result.size<=3000000){try{await photoDB.saveFallback(photoKey(account,url+'|candidate-v597'),result);candidateSaved=true;}catch{}}await savePhotoRecord(account,url,{...report,pipeline:566,repairVersion:597,status:'owner-review',issue:'owner-review',kind:old?.kind||'',reason:[...new Set([...localIssues,...sourceIssues,...candidateIssues,sourceReview?.identity==='mismatch'||candidateReview?.identity==='mismatch'?'Wrong product or pack size':sourceQA?.reason||'Source image needs a safer cutout'])].join(' · ').slice(0,240),nextAttempt,geminiStatus:providerStatus,engine,attempts,fingerprint,candidateSaved,candidateReport:report,regionUsed:Boolean(region),sourceReview:qcSourceSafe(sourceReview)?sourceReview:null,at:Date.now()},current);cutoutRetryAt.set(url,nextAttempt??Infinity);return;}
   if(isCatalog&&!sourceQA?.ok)throw Error('Original-to-cutout comparison failed');
   stage('Saving verified cutout');
   const stored=await storePersistedCatalogCutout(url,result,resolved,account);if(!current()||catalogSourceLocked(url))return;
   const object=stored==='cache'&&photoLocalRoute&&!revalidate?productCutoutCacheKey(url).url:makeCatalogPreview(result,resolved);catalogPreviewKinds.set(object,resolved);
   await savePhotoRecord(account,url,{...report,pipeline:isCatalog?566:report.pipeline,repairVersion:isCatalog?597:undefined,status:isCatalog?(verified||localPass?'ready':'owner-review'):(report.issue==='ok'?'ready':'owner-review'),issue:isCatalog&&!verified&&!localPass?'owner-review':report.issue,kind:resolved,stored,geminiStatus:verified?'verified':isCatalog&&localPass?'local-pixel-checked':'local-only',nextAttempt:isCatalog&&!verified&&!localPass?Date.now()+86400000:null,engine,reason:verified?'Exact product and pack checked by Gemini; final alpha checks passed':report.reason,sourceQA:isCatalog?'passed':undefined,cleanLock:isCatalog,recognition:detectedBarcode?'barcode-match':'approved-catalog-context',lastForceResult:'cleaned',attempts:0,at:Date.now()},current);
   if(!current()||catalogSourceLocked(url))return;if(isCatalog)await photoDB.saveFallback(photoKey(account,url+'|clean-locked'),result).catch(()=>{});if(!current())return;show(object);
   if(owner()&&productId&&(verified||localPass)&&current()&&repairActivity()){const cloud=await saveCloudPreview(db,account,productId,isCatalog?url+'|clean-locked':url,result,()=>current()&&owner()&&repairActivity());if(current())await savePhotoRecord(account,url,{...photoJournal.get(url),cloud},current);}
   cutoutRetryAt.delete(url);cutoutRetryCount.delete(url);
  }else throw Error('Cutout not yet available');
 }catch(e){
  if(state.user?.id!==account||authRefreshVersion!==epoch||state.offline||!navigator.onLine)return;
  const prior=photoJournal.get(url);if(qcVerifiedRecord(prior)){await savePhotoRecord(account,url,{...prior,repairVersion:597,lastForceResult:'retained',reason:'Prior checked cutout retained; source unavailable',at:Date.now()},()=>state.user?.id===account&&authRefreshVersion===epoch);return;}const old=prior?.repairVersion===597?prior:undefined,failure=failedPhotoRecord(old,Date.now(),String(e?.message||'Photo unavailable').slice(0,120));if(isCatalog){failure.pipeline=566;failure.repairVersion=597;}if(revalidate&&old?.kind){failure.kind=old.kind;failure.status='owner-review';failure.reason='Prior photo retained; source could not be revalidated';failure.nextAttempt=failure.attempts>=3?null:Date.now()+86400000;failure.pipeline=566;}
  cutoutRetryCount.set(url,failure.attempts);cutoutRetryAt.set(url,failure.nextAttempt??Infinity);
  await savePhotoRecord(account,url,failure,()=>state.user?.id===account&&authRefreshVersion===epoch);
 }finally{cutoutPending.delete(url)}
}
function displayReferencePhoto(product){
 if(state.page!=='lookup'||state.externalQuery!==state.search.trim()||!validGtin(product.barcode))return null;
 return state.externalResults.find(ref=>{
  const image=safeRetailProductImage(ref.image_url||ref.image_front_small_url);
  return image&&!brokenReferencePhotos.has(image)&&barcodeEquivalent(ref.code,product.barcode)&&
   (!canonicalPack(product.pack_size)||!canonicalPack(ref.quantity)||canonicalPack(product.pack_size)===canonicalPack(ref.quantity));
 });
}
function resultCards(products,mode='lookup'){return `<div class="result-list ${mode==='checkout'?'signature-register-shelf912':''}">${products.map(p=>{
 const reference=null; // never substitute an unreviewed public search image
 if(mode==='checkout')return `<button type="button" class="result-item signature-register-item912" data-addcart="${html(p.id)}" aria-label="Add ${html(p.name)}, ${peso(p.selling_price)} to cart"><span class="signature-merch912">${photo(p)}</span><span class="result-copy"><strong>${html(catalogDisplayName(p.name))}</strong><small>${html(p.pack_size||p.unit||'')}</small></span><span class="result-price"><strong>${peso(p.selling_price)}</strong></span><span class="result-chevron" aria-hidden="true">+</span></button>`;
 return `<button type="button" class="result-item" ${mode==='checkout'?`data-addcart="${p.id}"`:`data-lookup="${p.id}"`}>
${reference?publicPhoto(reference,'thumb'):photo(p)}<span class="result-copy"><strong>${html(p.name)}</strong><small>${html([p.pack_size,p.category].filter(Boolean).join(' · '))}</small>${reference?'<small>Public reference photo</small>':''}</span><span class="result-price"><strong>${peso(p.selling_price)}</strong><small>Owner approved</small></span><span class="result-chevron">${mode==='checkout'?'+':'›'}</span></button>`;
 }).join('')}</div>`;}
const googleWebSearchUrl = term=>'https://www.google.com/search?q='+encodeURIComponent(String(term||'').trim().slice(0,150)+' Philippines product price');
const brokenReferencePhotos=new Set();
function publicPhoto(p,size='thumb'){
 const url=safeRetailProductImage(p?.image_url||p?.image_front_small_url);
 const visual=usableCatalogPreview(url)||url;
 const photoInfo=' data-public-name="'+html(p?.product_name||'')+'" data-public-pack="'+
  html(p?.quantity||extractPack(p?.product_name)||'')+'" data-public-barcode="'+html(p?.code||'')+'"';
 return url&&!brokenReferencePhotos.has(url)
  ?`<img class="public-photo ${size}${visual!==url?' photo-cutout-applied'+(catalogPreviewKinds.get(visual)==='transparent'?'':' photo-crop-only')+(catalogRepairProfile(url)?' photo-targeted-repair':''):''}" src="${html(visual)}" data-cutout-source="${html(url)}" data-public-url="${html(url)}"${photoInfo} alt="${html(p.product_name||'Product')}" loading="${size==='hero'?'eager':'lazy'}" referrerpolicy="no-referrer"/>`
  :`<span class="public-photo ${size} photo-empty"${photoInfo} aria-label="Photo unavailable">${uiIcon('products')}</span>`;
}
function publicPriceLabel(p){
 const price=Number(p?.public_price?.price);
 return Number.isFinite(price)&&price>0?peso(price):'—';
}
function publicPriceDescription(p){
 const ref=p?.public_price;
 if(!ref)return 'Price not listed';
 if(ref.kind==='wholesale_case'&&Number(ref.case_quantity)>0&&Number(ref.case_price)>0)
  return 'Per piece estimate · case '+peso(ref.case_price)+' / '+ref.case_quantity+' pcs';
 const kinds={retailer:'Retail price',observed:'Observed price',suggested:'Suggested price',snippet:'Web snippet',ai_reference:'Web reference'};
 return html((kinds[ref.kind]||'Price reference')+' · '+(ref.source||p.source||'Public source'));
}
function publicReferencePrice(p){
 return p.public_price&&Number(p.public_price.price)>0?
  '<span class="public-unit-price">'+publicPriceLabel(p)+(p.public_price.kind==='wholesale_case'?' / pc':'')+'</span><small>'+publicPriceDescription(p)+'</small>':
  'Price unavailable<small>'+html(p.source||'Public source')+'</small>';
}
function publicPriceDetail(ref){
 const entry=ref?.public_price;
 const amount=Number(entry?.price);
 const available=Boolean(entry&&entry.currency==='PHP'&&Number.isFinite(amount)&&amount>0);
 const source=safeReferenceUrl(entry?.source_url);
 const sourceName=String(entry?.source||ref?.source||'Public source').slice(0,54);
 const isWholesale=entry?.kind==='wholesale_case';
 const sourceType=isWholesale?'Wholesale · per piece estimate':
  entry?.kind==='retailer'?'Retail reference':entry?.kind==='observed'?'Observed price':
  entry?.kind==='suggested'?'Suggested price':'Price reference';
 const observationDate=/^\d{4}-\d\d-\d\d$/.test(String(entry?.date||''))?' · '+entry.date:
  /^\d{4}-\d\d-\d\d/.test(String(entry?.retrieved_at||''))?' · checked '+String(entry.retrieved_at).slice(0,10):'';
 const isEstimate=Boolean(state.staffEstimate);
 const amountLabel=isEstimate?peso(state.staffEstimate):available?peso(amount)+(isWholesale?' / pc':''):'Price unavailable';
 const provenance=isEstimate?'Your estimate · not approved':
  available?sourceName+' · '+sourceType+observationDate:sourceName+' · Price not published';
 const wholesaleNote=!isEstimate&&available&&isWholesale&&Number(entry?.case_quantity)>0?
  '<p class="reference-case-note">Case '+peso(entry.case_price)+' ÷ '+Number(entry.case_quantity)+' pcs · calculated, not a retail quote</p>':'';
 const other=(Array.isArray(ref?.price_references)?ref.price_references:[]).filter(price=>
  price&&price.currency==='PHP'&&Number(price.price)>0&&price.source_url!==entry?.source_url)
  .filter((price,i,all)=>all.findIndex(p=>p.source_url===price.source_url)===i).slice(0,3);
 const prices=other.length&&!isEstimate?
  '<div class="reference-price-comparison" aria-label="Other public price references">'+
   other.map(price=>{
    const href=safeReferenceUrl(price.source_url),wholesale=price.kind==='wholesale_case';
    const unit=wholesale?' / pc':'';
    const label=(price.source||'Public source').slice(0,45);
    const explanation=wholesale&&Number(price.case_quantity)>0?
     ' · case '+peso(price.case_price)+' / '+Number(price.case_quantity):'';
    return '<div class="reference-price-compare-row"><span>'+html(label)+
     (wholesale?' <small>wholesale</small>':'')+'</span>'+
     (href?'<a href="'+html(href)+'" target="_blank" rel="noopener noreferrer">':'<strong>')+
     peso(price.price)+unit+html(explanation)+
     (href?'</a>':'</strong>')+'</div>';
   }).join('')+'</div>':'';
 return '<div class="approved-price reference-amount '+(!available&&!isEstimate?'reference-unavailable':'')+'">'+html(amountLabel)+'</div>'+
  '<p class="approved-caption reference-short-source">'+(source&&!isEstimate?
   '<a href="'+html(source)+'" target="_blank" rel="noopener noreferrer" title="View retailer price source">'+html(provenance)+'</a>':
   html(provenance))+'</p>'+wholesaleNote+prices;
}
function publicShortDetail(ref){
 const provided=String(ref?.description||'').trim();
 if(provided)return provided.replace(/\s+/g,' ').slice(0,86);
 const name=String(ref?.product_name||'');
 if(/\b(?:lau|laundry)\s*bar\b/i.test(name))return 'Laundry soap bar'+(/\bblue\b/i.test(name)?' · Blue':/\bwhite\b/i.test(name)?' · White':'');
 if(/\bmayonn?aise\b/i.test(name))return 'Mayonnaise';
 if(/\bshampoo\b/i.test(name))return 'Shampoo';
 if(/\b(?:biscuit|cookies)\b/i.test(name))return 'Biscuits / cookies';
 const category=String(ref?.categories||'').split(',')[0].replace(/^[a-z]{2}:/i,'').replace(/-/g,' ').trim();
 return category.slice(0,70);
}
function referenceEvidenceMarkup(ref){
 const sourceLink=(url,label,priceSource=false)=>{
  const href=safeReferenceUrl(url);
  return href?`<a href="${html(href)}" ${priceSource?'class="price-source"':''} target="_blank" rel="noopener noreferrer">${html(label)} ↗</a>`:html(label);
 };
 const product=sourceLink(ref.product_source_url||ref.source_url,ref.source||'Public product record');
 const photo=ref.image_url||ref.image_front_small_url;
 const photoOrigin=photo?sourceLink(ref.image_source_url||ref.source_url,ref.image_source||ref.source||'Public photo source'):'Photo unavailable';
 const photoBasis=ref.image_match_basis==='barcode'?' · Barcode match':ref.image_match_basis==='name_and_pack_size'?' · Name and pack size match':photo?' · From product record':'';
 const price=ref.public_price;
 const basis=price?.match_basis==='barcode'?' · Barcode match':price?.match_basis==='name_and_pack_size'?' · Name and pack size match':'';
 const priceOrigin=price?sourceLink(price.source_url,price.source||'Public price source',true)+html(' · '+referencePriceDate(price)+basis+(price.location?' · '+price.location:'')):'Price unavailable';
 return `<h3>Source &amp; confidence</h3><dl><dt>Product</dt><dd>${product}<small>${html([ref.match_confidence,ref.code].filter(Boolean).join(' · '))}</small></dd>
  <dt>Photo</dt><dd>${photoOrigin}${html(photoBasis)}</dd><dt>Price</dt><dd>${priceOrigin}</dd></dl>`;
}
function publicFactsMarkup(ref){
 const obj=ref?.source_facts;
 const rows=[];
 if(obj?.ingredients)rows.push(['Ingredients (source-reported)',obj.ingredients]);
 if(obj?.allergens)rows.push(['Allergens (source-reported)',obj.allergens]);
 if(obj?.labels)rows.push(['Labels (source-reported)',obj.labels]);
 if(obj?.source_updated_at&&Number.isFinite(Date.parse(obj.source_updated_at)))rows.push(['Source updated',String(obj.source_updated_at).slice(0,10)]);
 if(!rows.length&&!ref?.match_confidence)return '';
 return `<div class="public-facts-sheet"><strong>Product information · check original packaging</strong>
 ${ref?.match_confidence?`<p style="margin:0 0 7px">${html(ref.match_confidence)}</p>`:''}
 ${rows.length?`<dl>${rows.map(([label,value])=>`<dt>${html(label)}</dt><dd>${html(value)}</dd>`).join('')}</dl>`:''}
 <p>Community and web references can be incomplete or outdated. Always inspect the label for ingredients, allergens and the exact package variant.</p></div>`;
}
function selectedPublic(){return Number.isInteger(state.referenceIndex)?state.externalResults[state.referenceIndex]||null:null}
function displayReadyPublicReference(ref){
 const name=String(ref?.product_name||'').trim();
 const pack=String(ref?.quantity||extractPack(name)||'').trim();
 const source=ref?.source_url||ref?.product_source_url||'';
 const photo=safeRetailProductImage(ref?.image_url||ref?.image_front_small_url);
 const price=referencePrice(ref);
 const barcode=validGtin(ref?.code);
 const brand=String(ref?.brands||'').trim().length>=2;
 const retailer=new Set(['Sta. Lucia Grocers','Citimart Delivery','Iloilo Supermart',
  'Emmaflor Drugstore','MerryMart Wholesale','Daily Supermarket',
  'Nestlé MILO','Selecta Philippines','Lazada PH']).has(ref?.source);
 // Incomplete evidence still helps internal catalog matching, but the
 // visible staff list only shows complete or substantially complete SKUs.
 if(name.length<4||!safeReferenceUrl(source))return false;
 if(ref.identity_only||ref.identity_conflict)return Boolean(barcode&&validGtin(publicSearchTerm())&&barcodeEquivalent(ref.code,publicSearchTerm()));
 // A scanned GTIN plus a real public photograph is sufficient to display
 // the product even when no public PHP price has been published.
 if(!pack)return Boolean(barcode&&(photo||price));
 return Boolean((retailer&&(photo||price))||
  (photo&&(barcode||brand||price))||
  (barcode&&(brand||price))||(brand&&price));
}
function productPriceTools(ref){
 const exactBarcode=validGtin(ref?.code)?String(ref.code):'';
 return `<details class="product-price-tools" data-price-tools>
  <summary>${uiIcon('compare')} Compare product prices</summary>
  ${exactBarcode?`<div class="price-observations" data-price-history data-barcode="${html(exactBarcode)}"><p>Open to check dated price records.</p></div>`:
   '<p class="price-tools-caption">Scan the product barcode to check recorded price history.</p>'}
  <p class="price-tools-caption">Public retailer and price-history evidence is a reference only. Owner-approved prices remain independent.</p>
 </details>`;
}
async function hydratePriceTools(details){
 const host=details.querySelector('[data-price-history]');
 if(!host||host.dataset.loaded||host.dataset.loading)return;
 const barcode=host.dataset.barcode;
 if(!validGtin(barcode))return;
 host.dataset.loading='true';
 host.innerHTML='<p>Checking recorded prices…</p>';
 try{
  const response=await fetch('/api/price-trends?barcode='+encodeURIComponent(barcode),{headers:{Accept:'application/json'}});
  if(!response.ok)throw Error('unavailable');
  const data=await response.json();
  if(!details.isConnected)return;
  const rows=Array.isArray(data.observations)?data.observations.slice(0,6).filter(x=>x.currency==='PHP'&&Number(x.price)>0):[];
  if(!rows.length){host.innerHTML='<p>No Philippine peso observations recorded for this barcode.</p>';return}
  const amounts=rows.map(x=>Number(x.price)),min=Math.min(...amounts),max=Math.max(...amounts);
  host.innerHTML='<p class="price-history-summary">'+rows.length+' recent price observation'+(rows.length===1?'':'s')+' · '+peso(min)+(min!==max?' – '+peso(max):'')+'</p>'+
   '<ul class="price-history-list">'+rows.map(x=>{
    const href=safeReferenceUrl(x.source_url);
    return '<li><strong>'+peso(Number(x.price))+'</strong><span>'+html(String(x.date||'').slice(0,10))+
      (x.location?' · '+html(String(x.location).slice(0,65)):'')+(x.discounted?' · Promotion':'')+
      '</span>'+(href?'<a target="_blank" rel="noopener noreferrer" href="'+html(href)+'" aria-label="View dated price evidence">Source ↗</a>':'')+'</li>';
   }).join('')+'</ul><p class="price-tools-caption">Historical community observations across stores and dates; not a live store-price quote.</p>';
 }catch{if(details.isConnected)host.innerHTML='<p>Price history is temporarily unavailable. Use the retailer links below.</p>'}
 finally{delete host.dataset.loading;host.dataset.loaded='true';}
}
function bindPriceTools(dialog){
 dialog.querySelectorAll('[data-price-tools]').forEach(details=>{
  details.addEventListener('toggle',()=>{
   if(details.open)void hydratePriceTools(details);
  });
 });
}
function approvedOnlinePriceComparison(product){
 const matches=state.externalResults.filter(ref=>
  approvedProductForPublicReference(ref)?.id===product.id&&
  ref.public_price?.currency==='PHP'&&Number(ref.public_price.price)>0&&
  ref.public_price.kind!=='wholesale_case');
 const best=matches.sort((a,b)=>Number(Boolean(b.public_price?.source_url))-Number(Boolean(a.public_price?.source_url)))[0];
 if(!best)return '<div class="approved-online-compare"><small>Online price · Not available for this exact product</small></div>';
 const entry=best.public_price,amount=Number(entry.price),difference=Number(product.selling_price)-amount;
 const source=safeReferenceUrl(entry.source_url);
 return '<div class="approved-online-compare"><small>Online reference · '+html(entry.source||best.source||'Public source')+'</small>'+
 '<strong>'+peso(amount)+'</strong><small>Store vs online: '+(difference===0?'Same price':peso(Math.abs(difference))+(difference>0?' higher':' lower'))+'</small>'+
 (source?'<a href="'+html(source)+'" target="_blank" rel="noopener noreferrer">View source ↗</a>':'')+
 '<small>Unverified public price · check date and pack size</small></div>';
}
function priceDetailView(){
 const ref=selectedPublic(),p=state.lookup;
 if(ref){
  return `<div class="current-product reference-product reference-compact" data-public-detail="${state.referenceIndex}">
   <div class="product-display-stage reference-stage ${ref.image_url||ref.image_front_small_url?'has-image':'no-image'}" data-reference-image>${publicPhoto(ref,'hero')}</div>
   <h2>${html(ref.product_name)}</h2>
   <p class="reference-size">${html(ref.quantity||extractPack(ref.product_name)||'Size unconfirmed')}</p>
   ${publicShortDetail(ref)?`<p class="reference-short-description">${html(publicShortDetail(ref))}</p>`:''}
   <div data-reference-price>${publicPriceDetail(ref)}</div>
   ${productPriceTools(ref)}
   <form id="estimateReference" class="estimate-form compact-estimate-form">
    <label class="sr-only" for="estimateAmount">Your price estimate in Philippine pesos</label>
    <div class="estimate-controls"><input type="number" inputmode="decimal" id="estimateAmount" name="amount" min="0.01" max="200000" step="0.01" value="${html(state.staffEstimate||'')}" placeholder="Enter estimate (₱)" aria-label="Your price estimate in pesos"/><button class="btn light small" type="submit">Apply</button></div></form>
   <button type="button" id="proposePublicReference" class="btn reference-propose-button" title="Choose this product to submit a Staff price estimate for Owner review">＋ Add estimate</button>
  </div>`;
 }
 if(state.aiReference&&!p){
  const a=state.aiReference;
  const image=state.scanPreviewUrl?`<img class="public-photo hero" src="${html(state.scanPreviewUrl)}" alt="Scanned product"/>`:`<span class="public-photo hero photo-empty" aria-label="No product photo">${uiIcon('products')}</span>`;
  return `<div class="ai-reference-heading"><span class="ai-reference-mark">${uiIcon('scan')}</span><div><span class="eyebrow">AI IDENTIFICATION · REFERENCE</span><strong>Product identification</strong><small>Review brand and package size before use</small></div><span class="ai-confidence-pill">Unverified</span></div><div class="current-product reference-product ai-identification-product">
   <div class="product-display-stage reference-stage ai-reference-stage">${image}<span class="ai-stage-overlay">Visual reference only</span></div>
   <h2>${html(a.name)}</h2><p class="reference-size">${html([a.brand,a.size].filter(Boolean).join(' · ')||'Size unconfirmed')}</p>
   ${a.specs?.length?`<div class="ai-reference-specs">${a.specs.map(s=>`<span>${html(s)}</span>`).join('')}</div>`:''}
   <div class="approved-price reference-amount">${state.staffEstimate?peso(state.staffEstimate):'Price unavailable'}</div>
   <p class="approved-caption">${state.staffEstimate?'Staff estimate · not approved':'Price requires a public source or Owner approval.'}</p><a class="btn outline ai-google-verify" href="${html(googleWebSearchUrl([a.name,a.size].filter(Boolean).join(' ')))}" target="_blank" rel="noopener noreferrer">${uiIcon('web')} Check on Google</a>
   <form id="estimateReference" class="estimate-form"><label for="estimateAmount">Staff price estimate (₱)</label><div class="estimate-controls"><input type="number" inputmode="decimal" id="estimateAmount" name="amount" min="0.01" max="200000" step="0.01" value="${html(state.staffEstimate||'')}" placeholder="Enter estimate"/><button class="btn light small" type="submit">Apply</button></div></form>
   <div class="reference-warning">AI identification is not a verified product listing or approved selling price.</div>
  </div>`;
 }
 if(p)return `<div class="current-product j361-approved-product">${approvalPhotoStage(p)}${state.productPhotos.some(x=>x.product_id===p.id)?'<span class="owner-photo-label">✓ Owner-confirmed product photo</span>':''}<h2>${html(p.name)}</h2><p class="reference-size">${html([...new Set([p.pack_size,p.unit].filter(Boolean))].join(' · '))}</p>${photoIdentityNote981(p)?'<p class="j523-pack-warning photo-review-note981">'+html(photoIdentityNote981(p))+'</p>':recordedPackConflict(p,canonicalPack)?'<p class="j523-pack-warning">Check package size with the Owner.</p>':''}<div class="j361-price-block"><small>Store price</small><div class="approved-price">${peso(p.selling_price)}</div><span class="j361-approved-tag">${uiIcon('check')} Owner approved</span></div>${p.description?`<details class="j361-product-more"><summary>Product information</summary><p>${html(p.description)}</p></details>`:''}<details class="j361-product-more"><summary>Online price comparison</summary>${approvedOnlinePriceComparison(p)}</details>${owner()?`<button type="button" class="btn outline small catalog-photo-compare-launch" data-compare-approved-photo="${html(p.id)}">Compare photos</button>`:''} </div>`;
 return `<div class="price-placeholder price-v6-placeholder"><div class="placeholder-symbol">₱</div><h2>Search or scan a product</h2></div>`;
}
function lookupPage(){
 const searched=state.search.trim().length>0;
 return `<div class="lookup-layout lookup-v6 j311-lookup j360-lookup flow-lookup700 signature-scan951"><section class="panel lookup-workspace">
  <div class="j311-lookup-head"><div class="j360-search-title"><h2>Find a product</h2><small class="aura-lookup-hint990">Approved catalog</small></div><div class="brand-directory-actions">${savedScansButton()}</div></div>
  ${state.offline?`<div class="offline-hint" role="status">${uiIcon('lookup')} Saved prices · Synced ${html(state.cacheAsOf?new Date(state.cacheAsOf).toLocaleString('en-PH'):'unknown')} · Prices may have changed. Confirmed cash sales can be queued.</div>`:''}<div class="lookup-entry j311-search-command scanner-station860"><div class="station-device870" aria-hidden="true"><div class="station-display870"><small>PRICE LOOKUP</small><strong data-station-input870>Ready</strong></div><div class="station-lens870"><svg viewBox="0 0 100 38" fill="none"><path d="M10 4H3v8m87-8h7v8M3 26v8h7m87-8v8h-7" stroke="currentColor" stroke-width="2"/><path d="M20 7v24m5-24v24m6-24v24m9-24v24m4-24v24m8-24v24m5-24v24m9-24v24m4-24v24m9-24v24" stroke="currentColor" stroke-width="2"/></svg><i class="station-sweep870"></i></div></div><div class="searchbar-wrap lookup-field901"><input id="scanInput" class="searchinput" maxlength="90" value="${html(state.search)}" placeholder="Name, brand or barcode" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="Search by product name, weight, brand or barcode"/><button type="button" id="clearSearch" class="clear-search" aria-label="Clear search" ${state.search.length?'':'hidden'}>${uiIcon('close')}</button></div>
   <div class="lookup-controls j410-lookup-actions"><button type="button" class="btn camera-cta" id="cameraScan"><svg class="scan-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M3 12h18M8 9v6m3-6v6m3-6v6"/></svg><span>Scan product</span></button><button type="button" class="btn light" id="lookupSubmit" aria-label="Search">${uiIcon('lookup')}<span>Search</span></button></div></div>
   <p class="saved-scan-feedback" data-scan-feedback role="status" ${scanSavedMessage?'':'hidden'}>${html(scanSavedMessage)}</p>
   ${!searched?'<details class="j571-quick-find aura-secondary-disclosure" aria-label="Quick searches"><summary>Quick searches</summary><div class="grocery-quick-search j571-search-grid" role="group" aria-label="Explore product categories">'+[['Coffee under ₱20','Coffee under ₱20'],['Milk','Milk'],['Cooking oil','Cooking oil'],['Rice','Rice'],['Flour','Flour'],['Products without photos','Missing photos']].map(([q,label])=>'<button type="button" class="grocery-search-chip" data-grocery-search="'+html(q)+'" aria-label="'+html(q)+'"><span>'+html(label)+'</span></button>').join('')+'</div></details>':''}
   ${state.scanPreviewUrl?`<section class="scan-preview" aria-label="Scanned product photo" aria-busy="${Boolean(state.scanPreviewPending)}"><img src="${html(state.scanPreviewUrl)}" alt="Product photo being analyzed"/><div><strong>${state.scanPreviewPending?'Reading product photo…':'Scan result'}</strong><span class="muted" role="status">${html(state.scanPreviewPending?'Checking your barcode and label on this device':state.scanFeedback||'Review the matches below')}</span></div>${state.scanPhotoFile&&!state.scanPreviewPending?`<button type="button" id="retakeScanPhoto" class="btn outline small">Retake</button>`:''}<button type="button" id="clearScanPreview" class="scan-preview-dismiss" aria-label="Remove photo">${uiIcon('close')}</button></section>`:''}
   ${state.scanIdentity?`<p class="scan-verification" role="status">${html(state.scanIdentity.reason)} · Confirm the exact product before applying a store price.</p>`:''}
   ${state.aiSuggestions.length?`<div class="ai-suggestions"><div>${state.aiSuggestions.map(a=>`<button class="btn outline small" data-aisearch="${html(a.label)}" type="button">${html(a.label)}</button>`).join('')}</div></div>`:''}
   <div id="advancedProductAI"></div>
   <section id="combinedResults" class="combined-results" ${searched||state.scanPreviewUrl?'':'hidden'}><div class="sectiontop results-heading"><div><h3>Results</h3></div><span class="tag" hidden>${state.externalLoading?'Searching…':state.externalResults.length+' public'}</span></div>
   <div id="unifiedAISlot"></div>
   <div id="lookupMatches" class="unified-offers" aria-live="polite">${lookupResults()}</div><div id="discoverySaved" class="discovery-saved" role="status">${html(state.discoverySaveNotice||'')}</div>
  </section>
  </section><aside class="lookup-side j311-price-inspector"><section class="panel price-panel price-v6" id="pricePanel">${priceDetailView()}</section></aside></div>`;
}
// The Owner-supplied directory is only a spelling/product-line reference.
 // It cannot create sellable inventory or provide a product price.
function brandReferenceMarkup(query,limit=9){
 const hits=rankBrandDirectory(state.brandReferences,query,limit);
 if(!hits.length)return '';
 return '<section class="brand-reference-matches" aria-label="Saved brand directory matches">'+
  '<div class="brand-reference-heading"><strong>Brand directory</strong><small>'+hits.length+' names · unverified SKUs</small></div>'+
  '<div class="brand-reference-grid">'+hits.map(brandReferenceCard).join('')+'</div></section>';
}
function brandReferenceCard(item){
 const title=item.product_line?item.brand+' · '+item.product_line:item.brand;
 const regulatory=item.regulatory_note?' · Restricted-category reference':'';
 return '<button type="button" class="brand-reference-row" data-brand-ref="'+html(item.ref_key)+'">'+
  '<span class="brand-reference-label"><strong>'+html(title)+'</strong><small>'+html(item.segment+regulatory)+'</small></span>'+
  '<span class="brand-reference-action">Find item</span></button>';
}
function chooseBrandReference(item){
 if(!item)return;
 const query=[item.brand,item.product_line].filter(Boolean).join(' ').slice(0,90);
 state.page='lookup';state.search=query;state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;
 state.externalResults=[];state.externalQuery='';state.externalError='';
 render();schedulePublicSearch(query,true);
}
function openBrandDirectory(opener){
 const dialog=document.createElement('dialog');
 dialog.className='brand-directory-dialog';
 dialog.setAttribute('aria-labelledby','brandDirectoryTitle');
 dialog.innerHTML='<div class="brand-directory-head"><div><span class="eyebrow">OWNER-PROVIDED REFERENCES</span><h2 id="brandDirectoryTitle">Browse brands</h2></div><button type="button" class="brand-directory-close" aria-label="Close brand directory">✕</button></div>'+
  '<label class="brand-directory-search-label" for="brandDirectoryFilter">Search brand or product line</label>'+
  '<input type="search" id="brandDirectoryFilter" placeholder="e.g. Piattos, Milo, Dove, Biogesic" autocomplete="off">'+
  '<p class="brand-directory-counter" role="status"></p>'+
  '<div class="brand-directory-scroll"><div class="brand-directory-grid"></div></div>'+
  '<p class="brand-directory-footer">Reference names only. Exact products, package sizes and Owner-approved prices must be verified.</p>';
 document.body.append(dialog);
 const search=dialog.querySelector('#brandDirectoryFilter'),list=dialog.querySelector('.brand-directory-grid');
 const refresh=()=>{
  const q=search.value.trim();
  const matches=q?rankBrandDirectory(state.brandReferences,q,70):state.brandReferences.slice(0,70);
  list.innerHTML=matches.map(brandReferenceCard).join('')||'<p class="muted">No matching brand in this directory.</p>';
  dialog.querySelector('.brand-directory-counter').textContent='Showing '+matches.length+' of '+state.brandReferences.length+' saved references'+(!q?' · Type to find more':'');
 };
 search.addEventListener('input',refresh);
 dialog.querySelector('.brand-directory-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.remove();opener?.focus({preventScroll:true});if(state.lookup?.id===openingId989&&!document.querySelector('dialog[open]'))auraReturnPhoto989(origin989,returnRect989,motionAllowed)},{once:true});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 refresh();dialog.showModal();search.focus({preventScroll:true});
}
document.addEventListener('click',event=>{
 const browse=event.target.closest('[data-browse-brands]');
 if(browse){openBrandDirectory(browse);return}
 const button=event.target.closest('[data-brand-ref]');
 if(!button)return;
 const found=state.brandReferences.find(row=>row.ref_key===button.dataset.brandRef);
 if(!found)return;
 button.closest('dialog.brand-directory-dialog')?.close();
 chooseBrandReference(found);
});
// Verified public references improve an existing approved SKU rather than creating a duplicate.
// A public listing can improve an approved item, but must not create a duplicate SKU.
function approvedProductForPublicReference(ref){
 if(ref?.identity_only||ref?.identity_conflict)return null;
 return approvedCatalogMatch(ref,state.products);
}
const retailPhotoCheckAt=new Map();
function verifiedRetailPhoto(ref){
 const hosts={
  'Iloilo Supermart':['store.iloilosupermart.com','/wp-content/uploads/'],
  'Citimart Delivery':['cdn.store-assets.com','/s/377840/i/'],
  'Emmaflor Drugstore':['static.wixstatic.com','/media/'],
  'MerryMart Wholesale':['ddmmw-assets.s3.ap-southeast-1.amazonaws.com','/products/'],
  'Selecta Philippines':['assets.unileversolutions.com','/v1/'],
  'Nestlé MILO':['www.milo.com.ph','/sites/default/files/'],
  'Sta. Lucia Grocers':['media.staluciagrocers.com','/products/'],
  'Lazada PH':['ph-live-01.slatic.net','/p/']
 };
 const source=hosts[ref?.image_source||ref?.source];
 if(!source)return '';
 const safe=safeReferenceUrl(ref?.image_url);
 if(!safe)return '';
 try{const u=new URL(safe);return u.hostname===source[0]&&u.pathname.startsWith(source[1])&&
   (u.hostname!=='cdn.store-assets.com'||/^\/s\/377840\/i\/\d+\.(?:jpe?g|png|webp)$/i.test(u.pathname))&&
   (u.hostname!=='ph-live-01.slatic.net'||/^\/p\/[a-f0-9]{32}\.(?:jpe?g|png|webp)$/i.test(u.pathname))?safe:''}catch{return ''}
}
function imageSize(url){
 return new Promise(resolve=>{
  if(!url)return resolve(null);
  const picture=new Image();let complete=false;
  const finish=value=>{if(complete)return;complete=true;clearTimeout(timer);picture.onload=null;picture.onerror=null;resolve(value)};
  const timer=setTimeout(()=>finish(null),4700);
  picture.onload=()=>finish({width:picture.naturalWidth,height:picture.naturalHeight});
  picture.onerror=()=>finish(null);
  picture.referrerPolicy='no-referrer';picture.src=url;
 });
}
async function bestRetailPhotoReference(ref){
 const choices=[ref,...(Array.isArray(ref?.photo_candidates)?ref.photo_candidates.map(photo=>({
  ...ref,image_url:photo.image_url,image_source:photo.image_source,
  image_source_url:photo.image_source_url
 })):[])];
 const unique=[...new Map(choices.map(candidate=>[verifiedRetailPhoto(candidate),candidate]).filter(([url])=>url)).values()].slice(0,6);
 if(!unique.length)return null;
 const evaluated=await Promise.all(unique.map(async candidate=>({
  candidate,quality:await assessProductImage(candidate.image_url)
 })));
 // White / plain background wins; otherwise retain the best accurately matched photo.
 const choicesRanked=evaluated.filter(x=>x.quality&&Math.min(x.quality.width,x.quality.height)>=140&&
  Math.max(x.quality.width,x.quality.height)>=360)
  .sort((a,b)=>photoQualityScore(b.quality,b.candidate.image_source||b.candidate.source)-
   photoQualityScore(a.quality,a.candidate.image_source||a.candidate.source));
 return choicesRanked[0]?.candidate||null;
}
let factsPhotoCursor=0,factsAuditInProgress=false;
async function auditStoredFactsPhotoQuality(){
 if(factsAuditInProgress||!state.profile||state.offline||!navigator.onLine||navigator.connection?.saveData)return;
 const rows=state.products.filter(p=>p.active!==false&&!p.merged_into&&factsImage(p.image_url)&&!photoJournal.get(revisedPhotoUrl(p.image_url,p)));
 if(!rows.length)return;
 factsAuditInProgress=true;
 const selected=rows.slice(factsPhotoCursor,factsPhotoCursor+6);
 factsPhotoCursor=(factsPhotoCursor+selected.length)%rows.length;
 try{
  const checks=await Promise.all(selected.map(p=>auditFactsImage(p.image_url,state.user?.id).catch(()=>false)));
  if(checks.some(Boolean)){
   precacheProductImages(selected.filter((p,i)=>checks[i]),[],db);
   deferCatalogRender();
  }
 }finally{factsAuditInProgress=false}
}
// Image lifecycle owns routine source inspection; no competing 47-second photo audit.
async function improveApprovedRetailPhoto(product,ref){
 if(!owner()||!db||state.offline||!navigator.onLine||!product||product.image_url_locked||state.productPhotos.some(x=>x.product_id===product.id))return false;
 const uid=state.user?.id,epoch=authRefreshVersion;
 if(approvedProductForPublicReference(ref)?.id!==product.id&&
   !(['barcode','name_and_pack_size'].includes(ref?.match_basis)&&
    ref.image_source_url&&ref.image_url))return false;
 const proposed=verifiedRetailPhoto(ref);
 if(!proposed||proposed===product.image_url)return false;
 const key=product.id+'|'+proposed;
 if(Date.now()-(retailPhotoCheckAt.get(key)||0)<30*60*1000)return false;
 retailPhotoCheckAt.set(key,Date.now());
 const [newPhoto,previous]=await Promise.all([imageSize(proposed),(deprecatedFactsPhoto(product.image_url)||untrustworthyCatalogPhoto(product.image_url))?Promise.resolve(null):imageSize(product.image_url)]);
 if(!newPhoto||Math.min(newPhoto.width,newPhoto.height)<140||Math.max(newPhoto.width,newPhoto.height)<360)return false;
 const current=String(product.image_url||'').trim();
 if(current&&!deprecatedFactsPhoto(current)&&!untrustworthyCatalogPhoto(current)){
  const source=String(product.image_source_url||'');
  // Never replace an Owner-chosen photo or a photo with unknown provenance.
  if(!/open(?:food|products|beauty|petfood)facts\.org|daily\.com\.ph|iloilosupermart\.com|emmaflordrug\.com|merrymartwholesale\.com|citimartdelivery\.com|citimart\.com\.ph|staluciagrocers\.com|milo\.com\.ph|unilever\.com|lazada\.com\.ph/i.test(source))
   return false;
  const issue=imageIssue(current),confirmedBroken=issue==='unavailable'&&catalogImageChecks.get(current)?.failures>=2&&!previous;
  if(!confirmedBroken&&(!previous?.width||!previous?.height||newPhoto.width*newPhoto.height<previous.width*previous.height*1.35||Math.max(newPhoto.width,newPhoto.height)<Math.max(previous.width,previous.height)*1.1))return false;
 }
 if(!owner()||state.offline||uid!==state.user?.id||epoch!==authRefreshVersion||state.productPhotos.some(x=>x.product_id===product.id))return false;
 const latest=state.products.find(p=>p.id===product.id);
 if(!latest||String(latest.image_url||'').trim()!==current)return false;
 const sourceUrl=safeReferenceUrl(ref.image_source_url||ref.source_url);
 if(!sourceUrl)return false;
 try{
  const {data,error}=await db.rpc('set_verified_catalog_photo_v65',{
   p_product_id:product.id,p_new_url:proposed,p_source_url:sourceUrl,p_expected_url:current
  });
  if(error||!data?.updated||uid!==state.user?.id||epoch!==authRefreshVersion||state.offline)return false;
  const saved={id:product.id,image_url:data.image_url,image_source_url:data.image_source_url};
  state.products=state.products.map(p=>p.id===product.id?{...p,...saved}:p);
  if(state.lookup?.id===product.id)state.lookup={...state.lookup,...saved};
  persistApprovedCache();deferCatalogRender();
  state.smartCatalogMessage='Photo updated';
  const status=document.querySelector('#smartCatalogStatus');
  if(status)status.textContent=state.smartCatalogMessage;
  return true;
 }catch{return false}
}
function catalogPhotoCandidates(ref){
 const raw=[ref,...(Array.isArray(ref?.photo_candidates)?ref.photo_candidates.map(x=>({...ref,...x})):[])];
 return [...new Map(raw.map(x=>[verifiedRetailPhoto(x),x]).filter(([url])=>url)).values()].slice(0,5);
}
async function openCatalogPhotoComparison(product,opener){
 if(!owner()||!product||state.offline)return;
 const modal=document.createElement('dialog');modal.className='catalog-photo-compare-dialog';
 modal.setAttribute('aria-label','Compare verified product photos');
 modal.innerHTML='<div class="photo-compare-heading"><div><strong>Compare product photos</strong><small>'+html(product.name)+' · '+html(product.pack_size||'')+'</small></div><button class="btn outline small" data-photo-compare-close>Close</button></div>'+
 '<div class="photo-compare-current"><div class="photo-compare-thumb">'+photo(product,'medium')+'</div><div><strong>Current approved photo</strong><small>Owner uploads remain protected</small></div></div>'+
 '<div data-photo-compare-list role="status" class="photo-compare-options">Searching verified product pages…</div>';
 document.body.append(modal);modal.showModal();
 modal.querySelector('[data-photo-compare-close]').onclick=()=>modal.close();
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 modal.addEventListener('close',()=>{modal.remove();opener?.focus({preventScroll:true})},{once:true});
 const host=modal.querySelector('[data-photo-compare-list]');
 try{
  const query=[product.name,product.pack_size].filter(Boolean).join(' ').slice(0,90);
  const result=await searchPublicProducts(query);
  if(!modal.isConnected)return;
  const refs=(result.products||[]).filter(ref=>approvedCatalogMatch(ref,[product])?.id===product.id)
   .flatMap(ref=>catalogPhotoCandidates(ref)).slice(0,8);
  const ranked=(await Promise.all(refs.map(async ref=>({ref,quality:await imageSize(ref.image_url)}))))
   .filter(x=>x.quality&&Math.min(x.quality.width,x.quality.height)>=140)
   .sort((a,b)=>b.quality.width*b.quality.height-a.quality.width*a.quality.height).slice(0,5);
  if(!ranked.length){host.textContent='No confidently matched alternative photo was found.';return}
  host.innerHTML=ranked.map((x,i)=>'<div class="photo-compare-option">'+
   '<img src="'+html(x.ref.image_url)+'" alt="'+html(product.name)+' photo reference" loading="lazy" referrerpolicy="no-referrer">'+
   '<div><strong>'+html(x.ref.image_source||x.ref.source||'Public retailer')+'</strong>'+
   '<small>'+x.quality.width+'×'+x.quality.height+' · Verify packaging</small>'+
   '<button class="btn outline small" data-select-reference-photo="'+i+'" type="button">Use if better</button></div></div>').join('');
  host.querySelectorAll('[data-select-reference-photo]').forEach(btn=>btn.onclick=async()=>{
   const choice=ranked[Number(btn.dataset.selectReferencePhoto)];
   if(!choice)return;btn.disabled=true;btn.textContent='Checking…';
   const latest=state.products.find(p=>p.id===product.id);
   const changed=await improveApprovedRetailPhoto(latest,choice.ref);
   if(changed){
    host.textContent='Photo improved and recorded in correction history.';
   }else{
    btn.disabled=false;btn.textContent='Not applicable';
    const note=document.createElement('p');note.className='smart-note';
    note.textContent='No change: current image may be better, Owner-uploaded, or the reference needs stronger verification.';
    btn.closest('.photo-compare-option')?.append(note);
   }
  });
 }catch{if(modal.isConnected)host.textContent='Retailer photos are currently unavailable. Current product photo is unchanged.'}
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-compare-approved-photo]');
 if(!trigger)return;
 const p=state.products.find(item=>item.id===trigger.dataset.compareApprovedPhoto&&item.active!==false);
 if(p)void openCatalogPhotoComparison(p,trigger);
});
const barcodeLinkAttempts=new Map();
async function linkApprovedBarcode(product,barcode){
 if(!product||!validGtin(barcode)||barcodePackConflict({...product,barcode})||state.offline||!navigator.onLine||!db?.functions?.invoke)return false;
 if(validGtin(product.barcode)&&!barcodeEquivalent(product.barcode,barcode))return false;
 const needsLink=!validGtin(product.barcode);
 const needsPhoto=!product.image_url||untrustworthyCatalogPhoto(product.image_url);
 if(!needsLink&&!needsPhoto)return false;
 const uid=state.user?.id,epoch=authRefreshVersion;
 const key=product.id+':'+barcode,now=Date.now();
 if(now-(barcodeLinkAttempts.get(key)||0)<8*60*1000)return false;
 barcodeLinkAttempts.set(key,now);
 try{
  // Server independently rechecks the scanned GTIN, exact packaging and
  // verified reference. Staff cannot overwrite an Owner-approved price.
  const {data,error}=await db.functions.invoke('catalog-reference-link',{
   body:{product_id:product.id,barcode}
  });
  if(error||!data?.updated||!data.product||uid!==state.user?.id||epoch!==authRefreshVersion||state.offline)return false;
  const current=state.products.find(p=>p.id===product.id);
  if(!current)return false;
  const updated={...current,...data.product,name:current.name,
   selling_price:current.selling_price,image_url_locked:current.image_url_locked};
  if(current.image_url_locked)updated.image_url=current.image_url;
  state.products=state.products.map(p=>p.id===current.id?updated:p);
  if(state.lookup?.id===current.id)state.lookup=updated;
  persistApprovedCache();savedBarcodeScans.clearApproved();
  // A result may have arrived asynchronously after a barcode scan.
  if(referenceSearchPage())updateOnlinePanel();
  return true;
 }catch{return false;}
}
function improveCatalogFromPublicReferences(references){
 const seen=new Set();
 for(const ref of references){
  const product=approvedProductForPublicReference(ref);
  if(!product||seen.has(product.id))continue;
  seen.add(product.id);
  // Preserve the Owner's short display name. An authenticated server check
  // can attach an independently verified barcode and image to the same SKU.
  if(validGtin(ref.code))void linkApprovedBarcode(product,String(ref.code));
  else void enrichApprovedProduct(product);
  // Retailer photos are only applied to exact matches with better resolution.
  if(owner())void bestRetailPhotoReference(ref).then(photo=>photo&&improveApprovedRetailPhoto(product,photo)).catch(()=>{});
 }
}
function lookupResults(){
 if(!state.search.trim())return '';
 const intent=parseCatalogIntent(state.search);const inferred=!intent&&state.externalQuery===state.search.trim()?state.externalResults.map(approvedProductForPublicReference).filter(Boolean):[];
 const approvedProducts=[...new Map([...searchProducts(),...inferred].filter(Boolean).map(p=>[p.id,p])).values()];
 const similar=approvedProducts.length||intent?[]:similarProducts(state.search,state.products);
 const suggestions=similar.length?'<div class="jhb-similar"><small>Similar product names — select to check the exact size and variant.</small><div>'+similar.map(p=>'<button type="button" class="btn outline small" data-similar-product="'+html(p.id)+'">'+html(p.name+' '+(p.pack_size||''))+'</button>').join('')+'</div></div>':'';
 const rows=approvedProducts.map(p=>({score:scoreProduct(p,state.search),store:true,html:resultCards([p])}));
 if(!intent&&state.externalQuery===state.search.trim()){
  state.externalResults.forEach((p,i)=>{
   if(!displayReadyPublicReference(p))return;
   const score=scoreProduct({name:p.product_name,barcode:p.code,pack_size:p.quantity,aliases:[p.brands+' '+p.product_name]},state.search);
   if(!approvedProductForPublicReference(p))rows.push({score,store:false,html:publicReferenceRow(p,i)});
  });
 }
 rows.sort((a,b)=>Number(b.store)-Number(a.store)||(a.store?b.score-a.score:0));
 const currentQuery=!intent&&state.externalQuery===state.search.trim();
 const notice=currentQuery?(state.externalLoading?'Checking public product sources…':
  state.offline?(state.externalResults.length?'Saved public references · last observed prices may be outdated.':'No saved public price for this search · reconnect to update.') :
  state.externalError||(!rows.length&&externalStatus==='no_match'?'No matching product reference. Try the brand and package size.':'')):'';
 const approved=rows.filter(r=>r.store).map(r=>r.html).join('');
 const publicCards=rows.filter(r=>!r.store).map(r=>r.html).join('');
 const matchedRefs=state.externalQuery===state.search.trim()?state.externalResults.filter(displayReadyPublicReference):[];
 const exactHits=matchedRefs.filter(p=>p.match_basis==='exact_barcode').length;
 const photoHits=matchedRefs.filter(p=>p.image_url||p.image_front_small_url).length;
 const pricedHits=matchedRefs.filter(p=>p.public_price&&p.public_price.currency==='PHP').length;
 const smartSummary=false&&matchedRefs.length?
  '<div class="smart-search-summary" role="status">'+
   (exactHits?'Exact barcode match · ':'')+matchedRefs.length+' products · '+photoHits+' photos · '+pricedHits+' price references</div>':'';
 return (intent?'<div class="j360-search-filter"><span>'+uiIcon('lookup')+'</span><b>'+html(intent.kind==='missing_photo'?'Missing catalog photos':(intent.term||'All products')+' · '+({lt:'Below',lte:'Up to',gt:'Above',gte:'At least'}[intent.op])+' '+peso(intent.amount))+'</b><small>Local catalog · '+approvedProducts.length+(approvedProducts.length===100?'+':'')+' matches</small></div>'+(!approvedProducts.length?empty('No matching products','Try a different price or search.'): ''):'')+suggestions+(approved?`<section class="lookup-result-group approved-match-group"><div class="lookup-group-heading"><strong>${uiIcon('check')} Owner-approved catalog</strong><span>${rows.filter(r=>r.store).length} matched</span></div><div class="approved-match-list">${approved}</div></section>`:'')+
 (publicCards?`<details class="lookup-result-group public-match-group j330-public-group" ${approved?'':'open'}><summary class="lookup-group-heading"><strong>${uiIcon('products')} Public references</strong><span>${rows.filter(r=>!r.store).length} · unverified</span></summary><div class="public-reference-list">${publicCards}</div></details>`:'')+
 (intent?'':brandReferenceMarkup(state.search))+
 (smartSummary?smartSummary:'')+(currentQuery&&state.externalLoading&&!rows.length?'<div class="j410-search-skeleton" aria-hidden="true"><span></span><span></span><span></span></div>':'')+(notice?`<p class="online-empty ${state.externalLoading?'j330-loading':''}" role="status">${html(notice)}</p>${!state.offline&&state.externalError?'<button type="button" class="btn outline small" id="retryPublicSearch">Retry internet search</button>':''}`:'')+
 (currentQuery&&!state.externalLoading&&!rows.length?manualEstimateButton():'');
}
function publicReferenceRow(product,index){
 // Keep the search list concise; details and photos stay inside the popup.
 const display=String(product.product_name||'Product').replace(/\s*\(Fortified with B-Vitamins\)/ig,'').trim();
 const online=referencePrice(product);
 return '<button type="button" class="external-card reference-row public-reference-card compact-public-reference" data-reference="'+index+
  '" aria-label="View public reference for '+html(display)+'"><span class="reference-row-copy"><strong>'+html(display)+'</strong></span>'+
  '<span class="reference-row-price">'+(product.identity_conflict?'<span class="public-price-missing">Check variant</span>':product.identity_only?'<span class="public-price-missing">Identity only</span>':online?'<span class="public-unit-price">'+peso(online.price)+'</span>':'<span class="public-price-missing">Price unavailable</span>')+'</span></button>';
}
const publicSearchTerm=()=>String(state.page==='catalog'?state.staffCatalogSearch:state.search).trim();
const referenceSearchPage=()=>state.page==='lookup'||state.page==='catalog';
const manualEstimateButton=()=>'<button type="button" class="btn outline small" data-manual-estimate>＋ Add estimate</button>';
function staffCatalogHasMatch(query){
 return exactStoreMatches(query).length>0||groupCatalog(state.products,query).length>0;
}
function staffCatalogSuggestions(){
 const query=publicSearchTerm();
 const directory=brandReferenceMarkup(query,7);
 if(query.length<3||state.externalQuery!==query||staffCatalogHasMatch(query)&&!validGtin(query))return '';
 if(state.externalLoading&&!state.externalResults.length)return '<p class="online-empty" role="status">Finding product suggestions…</p>';
 const matches=[...new Map(state.externalResults.map(approvedProductForPublicReference)
  .filter(Boolean).map(p=>[p.id,p])).values()];
 const approved=matches.length?
  '<section class="lookup-result-group approved-match-group"><div class="lookup-group-heading"><strong>Owner-approved catalog</strong></div>'+
  '<div class="approved-match-list">'+resultCards(matches)+'</div></section>':'';
 const refs=state.externalResults.map((p,i)=>({p,i}))
  .filter(({p})=>displayReadyPublicReference(p)&&!approvedProductForPublicReference(p)).slice(0,12);
 if(!approved&&!refs.length)return directory+'<p class="online-empty">'+html(state.externalError||'No matching product reference found.')+'</p>'+
  manualEstimateButton();
 return approved+(refs.length?'<section class="lookup-result-group public-match-group">'+
  '<div class="lookup-group-heading"><strong>Public product references</strong></div>'+
  '<div class="public-reference-list">'+refs.map(({p,i})=>publicReferenceRow(p,i)).join('')+'</div></section>':'');
}
function auraPhotoOrigin989(opener,id){
 if(!opener?.isConnected||!id)return null;
 const rack=opener.closest?.('[data-rack864]');
 if(rack){
  let rows;try{rows=JSON.parse(rack.dataset.rows864||'[]')}catch{return null}
  const sourceButton=opener.closest('[data-rack-item864],[data-inspect-choice865]')||rack.querySelector('[data-focus864=true]');
  const index=Number(sourceButton?.dataset.rackItem864??sourceButton?.dataset.inspectChoice865);
  if(!sourceButton||!Number.isInteger(index)||rows[index]?.id!==id)return null;
  return sourceButton.querySelector('img');
 }
 const image=opener.matches?.('img')?opener:opener.querySelector?.('img');
 return image?.dataset.productId&&image.dataset.productId!==id?null:image||null;
}
function auraPhotoRect989(image){
 if(!image?.isConnected||!image.complete||!image.naturalWidth)return null;
 const r=image.getBoundingClientRect(),win=image.ownerDocument.defaultView;
 if(r.width<8||r.height<8||r.right<=0||r.left>=win.innerWidth||r.bottom<=0||r.top>=win.innerHeight)return null;
 return {left:r.left,top:r.top,width:r.width,height:r.height};
}
function auraReturnPhoto989(source,from,allowed){
 if(!allowed()||!from||!source?.isConnected)return false;
 const to=auraPhotoRect989(source),doc=source.ownerDocument;
 if(!to||!doc.body||typeof source.animate!=='function')return false;
 const ghost=doc.createElement('img');ghost.className='aura-flight989';ghost.alt='';ghost.setAttribute('aria-hidden','true');ghost.src=source.currentSrc||source.src;
 Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
 doc.body.append(ghost);
 const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2,scale=Math.min(to.width/from.width,to.height/from.height);
 try{const flight=ghost.animate([{transform:'translate(0,0) scale(1)',opacity:.9},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:0}],{duration:210,easing:'cubic-bezier(.2,.75,.25,1)'});flight.onfinish=flight.oncancel=()=>ghost.remove();setTimeout(()=>ghost.remove(),350);}catch{ghost.remove();return false}return true;
}

function showPriceDialog(opener){
 const dialog=document.createElement('dialog');
 const fromCatalog=Boolean(opener?.matches?.('[data-catalog-product]')||opener?.closest?.('[data-rack864=staff]'));const ownerShowcase=Boolean(owner()&&(opener?.matches?.('[data-immersive-product750]')||opener?.closest?.('[data-rack864=owner]')));const rack925=opener?.closest?.('[data-rack864]');let rackRows925=[];try{rackRows925=JSON.parse(rack925?.dataset.rows864||'[]')}catch{}const catalogIds=rackRows925.length?rackRows925.map(p=>p.id):fromCatalog?groupCatalog(state.products,state.staffCatalogSearch,state.staffCatalogCategory).flatMap(g=>g.products.map(p=>p.id)):[];
 dialog.className='product-detail-dialog aura-detail989 luxe-product980 j361-product-detail j410-product-detail immersive-detail750'+(fromCatalog?' catalog-approved-dialog':selectedPublic()?' compact-reference-dialog compact-reference-v45':'');
 dialog.setAttribute('aria-label',fromCatalog?'Approved store product details':'Product price details');
 const detailHeading=selectedPublic()?'Public reference':state.aiReference&&!state.lookup?'AI identification':fromCatalog?'Store product':'Product details';
 dialog.innerHTML='<div class="detail-dialog-header"><span tabindex="-1" autofocus>'+detailHeading+'</span><button type="button" class="close-detail" aria-label="Close product details" title="Close product details">✕</button></div><section class="panel price-panel price-v6"></section>';
 document.body.append(dialog);
 const panel=dialog.querySelector('section');
 panel.innerHTML=priceDetailView();
 const openingId989=state.lookup?.id,origin989=auraPhotoOrigin989(opener,openingId989);let returnRect989=null;
 const captureReturn989=()=>{if(state.lookup?.id===openingId989&&origin989&&motionAllowed())returnRect989=auraPhotoRect989(dialog.querySelector('.product-display-stage img'));};
 dialog.querySelector('button').onclick=()=>{captureReturn989();dialog.close()};dialog.addEventListener('cancel',captureReturn989);
 if(ownerShowcase){const manage=document.createElement('button');manage.type='button';manage.className='btn immersive-manage750';manage.textContent='Manage product';manage.onclick=()=>{const p=state.lookup;dialog.close();if(p&&owner()&&!state.offline)openEditProductDialog(p)};manage.disabled=state.offline;dialog.append(manage);}
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{dialog.remove();opener?.focus({preventScroll:true})},{once:true});
 if((fromCatalog||ownerShowcase)&&catalogIds.length>1){const header=dialog.querySelector('.detail-dialog-header'),nav=document.createElement('div');nav.className='j410-product-nav';const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');prev.type=next.type='button';prev.textContent='‹';next.textContent='›';prev.setAttribute('aria-label','Previous product');next.setAttribute('aria-label','Next product');count.setAttribute('role','status');nav.append(prev,count,next);header.prepend(nav);const update=()=>{const i=catalogIds.indexOf(state.lookup?.id);count.textContent=i>=0?(i+1)+' / '+catalogIds.length:'';prev.disabled=!adjacentProduct(catalogIds,state.lookup?.id,-1);next.disabled=!adjacentProduct(catalogIds,state.lookup?.id,1)};const browse=d=>{panel.scrollTop=0;const id=adjacentProduct(catalogIds,state.lookup?.id,d),p=id&&productBy(id);if(!p||p.active===false||p.merged_into)return;state.lookup=p;state.referenceIndex=null;state.activeProductPhoto=null;panel.innerHTML=priceDetailView();bindApprovedPhotoChoices(panel);bindPriceTools(dialog);prepareDetailCutout(panel);update()};prev.onclick=()=>browse(-1);next.onclick=()=>browse(1);bindSwipe(header,d=>browse(-d),e=>!e.target.closest('button'));update()}
 if(rack925&&rack925.dataset.rack864!=='checkout'&&!selectedPublic()&&state.lookup){const actions=document.createElement('div');actions.className='minimal-detail-actions925';actions.setAttribute('role','group');actions.setAttribute('aria-label','Product quick actions');for(const [kind,label] of [['basket','Add to basket'],['compare','Compare']]){const b=document.createElement('button');b.type='button';b.className='btn outline';b.textContent=label;b.onclick=()=>{const id=state.lookup?.id;if(!id||!rack925.isConnected)return;dialog.close();rack925.dispatchEvent(new CustomEvent('minimal-action925',{detail:{kind,id}}))};actions.append(b)}if(nativeAllowed610('checkout')){const add=document.createElement('button');add.type='button';add.className='btn';add.textContent='Add to checkout';add.onclick=()=>{const id=state.lookup?.id,p=id&&productBy(id);if(!p||p.active===false||p.merged_into||state.busy)return;dialog.close();if(nativeNavigate610('checkout')&&state.page==='checkout')cartAdd(id)};actions.append(add)}dialog.append(actions);dialog.classList.add('minimal-product-sheet925');}if((fromCatalog||ownerShowcase)&&!selectedPublic()&&!state.staffEstimate){dialog.classList.add('native-sheet617');bindNativePreviewDismiss(dialog,{motion:motionAllowed});dialog.classList.add('native-adaptive630','premium-preview670','flow-preview700');}dialog.showModal();nativePressFeedback(dialog);if(!dialog.classList.contains('native-sheet617')||!matchMedia('(max-width:600px) and (pointer:coarse)').matches)animateProductDetail(origin989||opener,dialog);else mobilePhotoFlight871(origin989||opener,dialog,motionAllowed);bindEstimateForm(panel);bindApprovedPhotoChoices(panel);bindPriceTools(dialog);
 // Owner-approved images use automatic conservative photo processing. Never apply a
 // second uncontrolled cutout that could crop Sprite or transparent packaging.
 const ref=selectedPublic();
 if(ref){void hydrateReference(state.referenceIndex);void tryRemoteProductCutout(ref,panel);}
 else prepareDetailCutout(panel);
}
function prepareDetailCutout(panel){const image=panel?.querySelector('.product-display-stage img[data-cutout-source]');const url=image?.dataset.cutoutSource;if(url){const p=productBy(image.dataset.productId);if(photoReport981(p)==='repair')void repairReportedPhoto981(p,url);else if(!photoKnownWrong981(p,url))void tryRemoteProductCutout({image_url:url},panel);}}
// V587: one viewer for both owner and staff; do not clone catalog sizing or data attributes.
function openFloatingProductPhoto(source,opener){
 if(!source||document.querySelector('dialog.j360-photo-viewer[open]'))return;
 const p=source.dataset.productId?productBy(source.dataset.productId):null;
 const raw=source.dataset.cutoutSource||'';
 const chosen=p?strictCatalogVisual(p,raw,source.dataset.photoBackup,source.dataset.photoManual==='1'):source.currentSrc||source.src;
 if(!chosen)return;
 const viewer=document.createElement('dialog');viewer.className='j360-photo-viewer inspection-view878';viewer.setAttribute('aria-label','Product photograph');
 const close=document.createElement('button');close.type='button';close.setAttribute('aria-label','Close photo preview');close.textContent='×';
 const image=document.createElement('img');image.src=chosen;image.alt=source.alt||'Product photograph';image.draggable=false;
 image.dataset.transparent=String(catalogPreviewKinds.get(chosen)==='transparent'||isImmutableCatalogAsset(chosen));
 const issue=p&&photoMismatch600(p,basePhotoUrl(raw));const note=document.createElement('p');note.className='j600-preview-note';note.textContent=issue||'';note.hidden=!issue;
 const stage=document.createElement('div');stage.className='inspection-stage878';stage.append(image);
 const tools=document.createElement('div');tools.className='inspection-tools878';tools.setAttribute('role','group');tools.setAttribute('aria-label','Photo zoom controls');
 const minus=document.createElement('button'),plus=document.createElement('button'),reset=document.createElement('button'),level=document.createElement('output');
 for(const b of [minus,plus,reset])b.type='button';
 minus.textContent='−';minus.setAttribute('aria-label','Zoom out');plus.textContent='+';plus.setAttribute('aria-label','Zoom in');reset.textContent='Reset';reset.setAttribute('aria-label','Reset photo zoom');level.textContent='100%';level.setAttribute('aria-label','Zoom level');tools.append(minus,level,plus,reset);
 viewer.append(close,stage,tools,note);document.body.append(viewer);const controls=bindPhotoZoom(stage,image,{onChange:p=>{level.textContent=Math.round(p.scale*100)+'%';minus.disabled=p.scale<=1;plus.disabled=p.scale>=4;reset.disabled=p.scale<=1}});minus.onclick=controls.zoomOut;plus.onclick=controls.zoomIn;reset.onclick=controls.reset;
 close.onclick=()=>viewer.close();viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
 viewer.addEventListener('close',()=>{viewer.remove();opener?.focus({preventScroll:true})},{once:true});bindNativePreviewDismiss(viewer,{motion:motionAllowed});viewer.showModal();close.focus({preventScroll:true});
}
function bindApprovedPhotoChoices(panel=$('#pricePanel')){
 const photo=panel?.querySelector('.j361-showcase img');if(photo)photo.onclick=()=>openFloatingProductPhoto(photo,photo.closest('.j361-showcase')?.querySelector('.j361-showcase-zoom'));
 panel?.querySelectorAll('[data-productphoto]').forEach(b=>b.onclick=()=>{
  state.activeProductPhoto=b.dataset.productphoto;panel.innerHTML=priceDetailView();bindApprovedPhotoChoices(panel);prepareDetailCutout(panel);
  // Automatic photo processing preserves the approved original.
 });
 bindPhotoSwipe(panel);
 const orbit=panel?.querySelector('.j363-orbit-open'),orbitProduct=state.lookup;if(orbit&&orbitProduct)orbit.onclick=()=>{if(owner()&&!state.offline&&navigator.onLine){const account=state.user?.id,authEpoch=authRefreshVersion;configureLegacyAssets({client:db,uid:account,current:()=>state.user?.id===account&&authRefreshVersion===authEpoch&&owner()&&!state.offline&&navigator.onLine,allowed:id=>state.products.some(p=>p.id===id&&p.active!==false&&!p.merged_into)})}void openProductOrbit({uid:state.user?.id,product:orbitProduct,photos:photoGallery(orbitProduct),source:panel.querySelector('.j361-showcase img')?.currentSrc||''})};
 const zoom=panel?.querySelector('.j361-showcase-zoom');
 if(zoom)zoom.onclick=()=>openFloatingProductPhoto(panel.querySelector('.j361-showcase img'),zoom);
}
function bindReferenceChoices(){
 const retry=document.querySelector('#retryPublicSearch');
 if(retry)retry.onclick=()=>schedulePublicSearch(publicSearchTerm(),true,true);
 // Public reference cards are handled by one delegated click listener below,
 // including cards rendered after an asynchronous search refresh.
 observePublicEvidence();}
// Capture reference clicks before page-level handlers rerender search results.
function openPublicReferenceCard(event){
 const card=event.target?.closest?.('[data-reference].public-reference-card');
 if(!card)return;
 event.preventDefault();
 event.stopPropagation();
 const index=Number(card.dataset.reference);
 const product=state.externalResults[index];
 if(!Number.isInteger(index)||index<0||!product)return;
 state.referenceIndex=index;state.lookup=null;state.activeProductPhoto=null;state.staffEstimate=null;
 try{showPriceDialog(card)}catch(error){
  console.error('Public reference dialog failed',error);
  warn('Unable to open this reference. Please try again.');
 }
}
document.addEventListener('click',openPublicReferenceCard,true);
const referenceRequests=new WeakMap();
let publicEvidenceObserver;
const visibleEvidenceBudget=new WeakMap();
function observePublicEvidence(){
 publicEvidenceObserver?.disconnect();
 if(!referenceSearchPage()||!state.externalResults.length)return;
 const results=state.externalResults;
 const budget=visibleEvidenceBudget.get(results)||{started:0,active:0,queue:[]};
 visibleEvidenceBudget.set(results,budget);
 function pump(){
  if(state.externalResults!==results)return;
  while(budget.active<2&&budget.started<8&&budget.queue.length){
   const index=budget.queue.shift();
   if(referenceRequests.has(results[index]))continue;
   budget.started++;budget.active++;
   void hydrateReference(index).finally(()=>{budget.active--;pump();});
  }
 }
 const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   observer.unobserve(entry.target);
   budget.queue.push(Number(entry.target.dataset.reference));
  }
  pump();
 },{rootMargin:'100px'});
 publicEvidenceObserver=observer;
 for(const element of document.querySelectorAll('#lookupMatches [data-reference], #staffCatalogSuggestions [data-reference]')){
  const ref=results[Number(element.dataset.reference)];
  if(ref&&(validGtin(ref.code)||ref.quantity||extractPack(ref.product_name))&&!referenceRequests.has(ref)&&
   (!(ref.image_url||ref.image_front_small_url)||!referencePrice(ref))){
   if(observer)observer.observe(element);
   else if(budget.queue.length<8)budget.queue.push(Number(element.dataset.reference));
  }
 }
 if(!observer)pump();
}
async function hydrateReference(index,exclude=''){
 const ref=state.externalResults[index];
 if(!ref||state.offline||state.externalQuery!==publicSearchTerm())return;
 const image=Boolean(exclude||!(ref.image_url||ref.image_front_small_url)),price=!referencePrice(ref);
 if(!image&&!price)return;
 const requested=referenceRequests.get(ref)||new Map();
 const key=[image,price,exclude].join('|');
 if(requested.has(key))return requested.get(key);
 // A broken upstream thumbnail gets one request for an alternate photo.
 if(exclude&&[...requested.keys()].some(value=>value.split('|')[2]))return;
 const job=fetchReferenceDetails(ref,{image,price,exclude}).then(details=>{
  if(!details||state.externalResults[index]!==ref||!referenceSearchPage())return;
  if(brokenReferencePhotos.has(details.image_url))details={...details,image_url:null};
  const next=addReferenceEvidence(ref,details,{replaceImage:Boolean(exclude)});
  const photoChanged=next.image_url!==ref.image_url,priceChanged=next.public_price!==ref.public_price;
  if(!photoChanged&&!priceChanged)return;
  Object.assign(ref,next);
  const card=$(`[data-reference="${index}"]`);
  if(photoChanged&&card)card.querySelector('.public-reference-visual').innerHTML=publicPhoto(ref);
  if(priceChanged&&card)card.querySelector('.reference-row-price').innerHTML=publicReferencePrice(ref);
  document.querySelectorAll(`[data-public-detail="${index}"]`).forEach(panel=>{
   if(photoChanged){const stage=panel.querySelector('[data-reference-image]');stage.innerHTML=publicPhoto(ref,'hero');stage.classList.replace('no-image','has-image');prepareDetailCutout(panel);}
   if(priceChanged)panel.querySelector('[data-reference-price]').innerHTML=publicPriceDetail(ref);
   const details=panel.querySelector('[data-reference-evidence]');if(details)details.innerHTML=referenceEvidenceMarkup(ref);
  });
 });
 requested.set(key,job);referenceRequests.set(ref,requested);
 return job;
}
function updateLookupUI(){
 const combined=$('#combinedResults');if(combined)combined.hidden=!state.search.trim()&&!state.aiReference&&!state.scanPreviewUrl;
 const matches=$('#lookupMatches');if(matches)matches.innerHTML=lookupResults();
 const detail=$('#pricePanel');if(detail)detail.innerHTML=priceDetailView();
 bindDelegatedLookup();bindReferenceChoices();automaticLookupAI();
}
let offlineCheckoutBusy=false;
let onlineCheckoutAttempt={signature:'',id:''};
function offlineSaleStorageKey(){return 'jhb-offline-sales-v62:'+(state.user?.id||'none')}
function offlineSales(){
 try{const rows=JSON.parse(localStorage.getItem(offlineSaleStorageKey())||'[]');
  return Array.isArray(rows)?rows.filter(x=>x&&x.id&&Array.isArray(x.items)):[];
 }catch{return []}
}
function saveOfflineSales(rows){
 localStorage.setItem(offlineSaleStorageKey(),JSON.stringify(rows));
}
function offlineSalesPanel(){
 const rows=offlineSales();
 return rows.length?'<div class="offline-sale-queue"><strong>'+rows.length+' queued cash sale(s)</strong>'+
  '<small>Payment confirmed locally · server stock changes only after validation</small>'+
  (rows.find(x=>x.error)?'<small class="smart-warning">Needs review: '+html(rows.find(x=>x.error).error)+'</small>':'')+
  '<div class="smart-actions"><button type="button" class="btn small" id="syncQueuedSales" '+(state.offline?'disabled':'')+
  '>Sync safely</button><button type="button" class="btn outline small" id="discardQueuedSales">Discard queued sale</button></div></div>':
  (state.offline?'<div class="offline-sale-queue"><strong>Offline cashier</strong><small>Cash sales can be queued after payment. Cached owner stock reflects pending sales; server stock updates on reconnect.</small></div>':'');
}
async function queueCashSale(payment){
 const uid=state.user?.id;if(!uid)throw Error('Sign in first.');return withAccountLock('sales:'+uid,()=>queueCashSaleLocked(payment,uid));
}
function queueCashSaleLocked(payment,uid){
 if(state.user?.id!==uid)throw Error('Account changed.');
 if(!state.user?.id||!state.profile||!state.cart.length)throw Error('Sign in and add products first.');
 if(payment.method!=='cash')throw Error('Offline GCash cannot be verified. Use confirmed cash only.');
 const items=state.cart.map(x=>({product_id:x.id,quantity:x.qty,expected_price:Number(productBy(x.id)?.selling_price)}));
 const amount=state.cart.reduce((n,x)=>n+Number(productBy(x.id)?.selling_price||0)*x.qty,0);
 const received=Number(payment.received);
 if(!Number.isFinite(received)||received<amount)throw Error('Cash received is below the cached selling total.');
 if(items.some(x=>!Number.isSafeInteger(x.quantity)||x.quantity<1||!Number.isFinite(x.expected_price)||x.expected_price<=0))throw Error('Every product needs a valid approved price and quantity.');
 const jobs=offlineSales();if(jobs.length>=200)throw Error('Maximum 200 queued sales. Reconnect before making more.');
 if(owner()&&state.stock.length&&items.some(item=>item.quantity>stockOf(item.product_id)))throw Error('Insufficient last-synced stock after queued sales. Check physical stock before continuing.');
 if(!confirm('Customer already paid '+peso(received)+' cash?\n\nQueue this sale offline for later stock validation. Do not queue until payment is confirmed.'))return false;
 jobs.push({id:crypto.randomUUID(),items,received,method:'cash',amount,
  prices:items.map(x=>({id:x.product_id,price:Number(productBy(x.product_id)?.selling_price)})),
  createdAt:new Date().toISOString()});
 saveOfflineSales(jobs);
 state.cart=[];cartSerial860++;cartSheet860=false;render();warn('Cash sale queued. Inventory will update when synchronized.',true);
 return true;
}
async function syncOfflineSales(force=false){
 if(offlineCheckoutBusy||!state.user||state.offline||!navigator.onLine||!offlineSales().length)return;
 const uid=state.user.id;offlineCheckoutBusy=true;
 try{await withAccountLock('sales:'+uid,async()=>{
  if(state.user?.id!==uid||state.offline||!navigator.onLine)return;
  let success=0;const jobs=offlineSales(),outcomes=new Map();
  for(const job of jobs){
   if(!allowSyncAttempt('sales:'+uid,job.id,force))continue;
   if(state.user?.id!==uid||state.offline||!navigator.onLine)break;
   try{
    // Server checks the request ID before checking live prices and stock.
    // A lost response must be recoverable even if the product changed afterward.
    if(state.user?.id!==uid||state.offline||!navigator.onLine)break;
    const {data,error}=await db.rpc('checkout_sale_v62',{
     p_items:job.items.map(item=>({
      ...item,expected_price:job.prices.find(p=>p.id===item.product_id)?.price
     })),p_payment_method:'cash',p_received:job.received,p_request_id:job.id
    });
    if(error)throw error;
    if(!data?.sale_id)throw Error('Could not confirm sale creation');
    success++;clearSyncRetry('sales:'+uid,job.id);outcomes.set(job.id,{posted:true});
   }catch(error){recordSyncFailure('sales:'+uid,job.id,error);outcomes.set(job.id,{error:String(error.message||error).slice(0,130)})}
  }
  if(state.user?.id!==uid)return;
  const remaining=keepPendingSales(offlineSales(),outcomes);saveOfflineSales(remaining);
  if(success){warn(success+' queued sale(s) synchronized and stock deducted',true);void load();}
  else if(remaining.length)warn('Queued sales need review. Check stock, prices, or connection.');
  const info=$('.offline-sale-queue');if(info&&state.page==='checkout'&&!success)info.outerHTML=offlineSalesPanel();
 });}finally{offlineCheckoutBusy=false;}
}
let cashierBrowse906={category:'',page:0};
function checkoutMatches623(){
 const searched=Boolean(state.search.trim()),all=bestCatalogDisplay(state.products).filter(p=>p.active!==false&&!p.merged_into&&p.selling_price!=null&&String(p.selling_price).trim()!==''&&Number.isFinite(Number(p.selling_price))&&Number(p.selling_price)>=0);
 const ids=new Set(all.map(p=>p.id)),products=searched?searchProducts().filter(p=>ids.has(p.id)):all;
 if(!products.length)return empty('No products',searched?'Try another search.':'No approved products yet.');
 if(searched)return '<div class="cashier-direct902" role="group" aria-label="Matching approved products"><div class="pos-count906">'+products.length+' matching products</div>'+resultCards(products,'checkout')+'</div>';
 const categories=[...new Set(all.map(categoryOf))].sort((a,b)=>a.localeCompare(b));if(cashierBrowse906.category&&!categories.includes(cashierBrowse906.category))cashierBrowse906={category:'',page:0};
 const filtered=all.filter(p=>!cashierBrowse906.category||categoryOf(p)===cashierBrowse906.category),pages=Math.max(1,Math.ceil(filtered.length/24));cashierBrowse906.page=Math.max(0,Math.min(pages-1,cashierBrowse906.page));const page=cashierBrowse906.page,items=filtered.slice(page*24,(page+1)*24);
 return '<div class="cashier-direct902 pos-quick906" role="group" aria-label="Quick add approved products"><header class="pos-filter906"><label for="posCategory906">Select an aisle</label><select id="posCategory906"><option value="">All categories</option>'+categories.map(c=>'<option value="'+html(c)+'" '+(cashierBrowse906.category===c?'selected':'')+'>'+html(c)+'</option>').join('')+'</select><small>'+filtered.length+' products · '+(page+1)+' / '+pages+'</small>'+(pages>1?'<div class="pos-pages906"><button type="button" class="btn outline small" data-pos-page906="-1" '+(page===0?'disabled':'')+'>Previous</button><button type="button" class="btn outline small" data-pos-page906="1" '+(page===pages-1?'disabled':'')+'>Next products</button></div>':'')+'</header>'+resultCards(items,'checkout')+'</div>';
}
function bindPos906(){const target=$('#lookupMatches');if(!target||state.page!=='checkout')return;const refresh=()=>{target.innerHTML=checkoutMatches623();target.scrollTop=0;bindDelegatedLookup();observeCatalogPhotos()};const filter=target.querySelector('#posCategory906');if(filter)filter.onchange=()=>{cashierBrowse906={category:filter.value,page:0};refresh();target.querySelector('#posCategory906')?.focus({preventScroll:true})};for(const b of target.querySelectorAll('[data-pos-page906]'))b.onclick=()=>{if(b.disabled)return;cashierBrowse906.page+=Number(b.dataset.posPage906);refresh();target.querySelector('[data-pos-page906]:not([disabled])')?.focus({preventScroll:true})};}
function legacyCashierShelves864(groups){
 return [...groups].map(([category,rows])=>'<section class="cashier-aisle860"><h3>'+html(category)+'</h3><div class="basket-shelf840 cashier-shelf860" tabindex="0" role="region" aria-label="'+html(category)+' products">'+rows.map(p=>'<button type="button" class="cashier-item860" data-addcart="'+html(p.id)+'" aria-label="Add '+html(p.name)+' to cart"><span class="basket-photo840">'+photo(p,'basket-image840')+'</span><b>'+html(catalogDisplayName(p.name))+'</b><strong>'+peso(p.selling_price)+'</strong><span aria-hidden="true">+</span></button>').join('')+'</div></section>').join('');
}
function basketVisual850(){const rows=state.cart.map(x=>({p:productBy(x.id),qty:x.qty})).filter(x=>x.p);if(!rows.length)return '';return '<div class="basket-composition850" role="group" aria-label="Selected products preview">'+rows.slice(0,5).map(({p,qty},i)=>'<div class="basket-visual850" data-slot850="'+i+'"><div class="basket-photo869">'+photo(p,'small')+'</div><span>'+html(qty)+'×</span></div>').join('')+(rows.length>5?'<span class="basket-extra850">+'+(rows.length-5)+' more</span>':'')+'</div>'}
function cartLines623(){return basketVisual850()+(state.cart.map(x=>{let p=productBy(x.id);return p?`<div class="cartline immersive-cartline750"><div class="immersive-cart-identity750"><span class="immersive-cart-photo750">${photo(p,'small')}</span><div><b>${html(p.name)}</b><br><span class="muted">${peso(p.selling_price)} each</span></div></div><div class="qtyrow"><button type="button" data-cartminus="${x.id}" aria-label="Decrease ${html(p.name)} quantity">−</button><b>${x.qty}</b><button type="button" data-cartplus="${x.id}" aria-label="Increase ${html(p.name)} quantity">+</button></div></div>`:''}).join('')||empty('Cart is empty','Add products to start a checkout.'));}
function syncCashier877(){const root=$('.store-cashier860');if(!root)return;syncReadout877(root,cartReadout877(state.cart,state.products),peso);const account=state.user?.id;syncCustomerPreview(root,{getCart:()=>state.cart,getProducts:()=>state.products,allowed:()=>Boolean(account&&state.profile&&state.user?.id===account&&state.page==='checkout'),money:peso});const title=root.querySelector('[data-cart-title877]');if(title)title.textContent='Pushcart '+cartSerial860;if(!state.cart.length){beltFeedback877(root,{name:''});}root.dataset.cartOpen860=String(cartSheet860);$('#cartDock860')?.setAttribute('aria-expanded',String(cartSheet860));}
function refreshCart623(){
 if(state.page!=='checkout')return false;const started630=performance.now();const list=$('#nativeCartLines623'),count=$('#nativeCartCount623'),totalNode=$('#nativeCartTotal623'),checkout=$('#checkoutForm'),summary=totalNode?.parentElement;
 if(!list||!count||!totalNode||!checkout||!summary)return false;
 const focused=document.activeElement,plus=focused?.dataset.cartplus,minus=focused?.dataset.cartminus,amount=checkout.elements.namedItem('received'),previous=Number(summary.dataset.cartTotal623),total=state.cart.reduce((s,x)=>s+Number(productBy(x.id)?.selling_price||0)*x.qty,0);
 const cartScroll902=list.scrollTop;list.innerHTML=cartLines623();list.scrollTop=cartScroll902;count.textContent=state.cart.reduce((s,x)=>s+x.qty,0)+' pcs';totalNode.textContent=peso(total);summary.dataset.cartTotal623=String(total);if($('#cartDockCount860'))$('#cartDockCount860').textContent=count.textContent;if($('#cartDockTotal860'))$('#cartDockTotal860').textContent=peso(total);if(total!==previous){pulse800(totalNode,motionAllowed);if(motionAllowed()&&total>previous)count.animate?.([{scale:1},{scale:1.15},{scale:1}],{duration:280,easing:'ease-out',fill:'none'})}
 if(amount)amount.value=updatedReceived623(amount.value,previous,total);checkout.querySelector('button[type=submit],button:not([type])').disabled=!state.cart.length;checkout.dispatchEvent(new Event('input'));bindDelegatedLookup();syncQueue871();syncCashier877();
 if(plus||minus){const target=[...list.querySelectorAll(plus?'[data-cartplus]':'[data-cartminus]')].find(b=>b.dataset[plus?'cartplus':'cartminus']===(plus||minus));target?.focus({preventScroll:true});}recordTiming630('cart',performance.now()-started630);return true;
}
let cartSheet860=false,cartSerial860=1;
function queueMarkup871(){const held=heldCarts871.list(state.user?.id);return '<details class="living-queue871" '+(held.length?'open':'')+'><summary>Unpaid cart queue <span>'+held.length+' / 4</span></summary><p data-held-storage875 role="status">'+(held.length&&!heldCarts871.durable(state.user?.id)?'Tab storage unavailable · held carts are in memory only. ':'')+(heldCarts871.mode(state.user?.id)==='device'?'Held unpaid carts remain on this device after closing the browser. Signing out discards them.':'Held unpaid carts remain in this tab when session storage works. Closing the tab or signing out discards them.')+' Stock is not reserved; current prices apply on resume.</p><button type="button" class="btn outline" id="holdCart871" '+(!state.cart.length||held.length>=4?'disabled':'')+'>Hold current unpaid cart</button><div class="held-list871">'+held.map(r=>'<div class="held-row872"><button type="button" data-resume-cart871="'+r.id+'" '+(state.cart.length?'disabled':'')+'><span>Held cart '+r.id+'</span><small>'+r.items.reduce((n,x)=>n+x.qty,0)+' pcs · Resume ↗</small></button><button type="button" data-discard-cart872="'+r.id+'" aria-label="Discard held cart '+r.id+'">×</button></div>').join('')+'</div></details>'}
function syncQueue871(){const hold=$('#holdCart871');if(!hold)return;hold.disabled=state.busy||!state.cart.length||!heldCarts871.available(state.user?.id)||heldCarts871.list(state.user?.id).length>=4;document.querySelectorAll('[data-resume-cart871]').forEach(b=>b.disabled=state.busy||state.cart.length>0)}
function bindQueue871(){const hold=$('#holdCart871');if(!hold)return;const uid=state.user?.id,role=state.profile?.role,current=()=>state.user?.id===uid&&Boolean(state.profile)&&state.profile.role===role;hold.onclick=()=>{if(state.busy||state.scanning||!uid||!state.cart.length||!current())return;if(!confirm('Hold this unpaid cart? Do not hold if the customer has already paid. Payment entry will be reset.'))return;const snapshot=state.cart.map(x=>({...x}));void task(async()=>{const id=await heldCarts871.hold(uid,snapshot,current);if(!current())return;if(id===null)return warn('Unable to hold cart. Storage may be unavailable.');state.cart=[];cartSheet860=false;render();warn(heldCarts871.mode(uid)==='device'?'Unpaid cart saved on this device.':heldCarts871.durable(uid)?'Unpaid cart saved in this tab.':'Unpaid cart held in memory only.',true)})};document.querySelectorAll('[data-resume-cart871]').forEach(b=>b.onclick=()=>{if(state.busy||state.scanning||state.cart.length||!uid||!current())return;void task(async()=>{let error='';const items=await heldCarts871.take(uid,Number(b.dataset.resumeCart871),items=>{const v=validateCheckoutItems(items,state.products);error=v.error||'';return v.ok},current);if(!current())return;if(!items){refreshHeldQueue882();return warn(error||'Held cart unavailable or already resumed.')}state.cart=items;cartSheet860=false;render();warn('Cart resumed at current approved prices.',true)})});document.querySelectorAll('[data-discard-cart872]').forEach(b=>b.onclick=()=>{if(state.busy||state.scanning||!uid||!current())return;if(!confirm('Discard this unpaid held cart? No sale or inventory change will be recorded.'))return;void task(async()=>{const removed=await heldCarts871.discard(uid,Number(b.dataset.discardCart872),current);if(current()){refreshHeldQueue882();if(!removed)warn('Held cart was unavailable or storage is blocked.')}})});syncQueue871()}
function refreshHeldQueue882(){const host=document.querySelector('.living-queue871');if(!host||state.page!=='checkout'||!state.profile)return;const wasOpen=host.open;host.outerHTML=queueMarkup871();const next=document.querySelector('.living-queue871');if(next&&wasOpen)next.open=true;bindQueue871()}
window.addEventListener('storage',event=>{if(state.user?.id&&event.key===queueKey882(state.user.id)&&heldCarts871.mode(state.user.id)==='device')refreshHeldQueue882()});
window.addEventListener('beforeunload',e=>{if(state.profile&&state.user?.id&&(state.cart.length||heldCarts871.list(state.user.id).length&&!heldCarts871.durable(state.user.id))){e.preventDefault();e.returnValue=''}});
function syncRush872(){const root=$('.store-cashier860');if(!root||state.page!=='checkout')return;root.dataset.rush872=String(rush872.active(state.user?.id,performance.now()));}
function recordRush872(){if(state.page!=='checkout')return;rush872.record(state.user?.id,performance.now());syncRush872();clearTimeout(rushTimer872);rushTimer872=setTimeout(syncRush872,15100)}
function cashierMotion872(){return motionAllowed()&&!rush872.active(state.user?.id,performance.now())}
function checkoutPage(){let total=state.cart.reduce((s,x)=>s+Number(productBy(x.id)?.selling_price||0)*x.qty,0);return `<div class="grid2 checkout-v245 jhb-checkout j410-checkout flow-cashier700 immersive-cashier750 store-cashier860 signature-register951 register-contained982" data-cart-open860="${cartSheet860}"><section class="panel cashier-floor860"><div class="cashier-input906"><div class="sectiontop lookup-title"><h2>Find products</h2>${savedScansButton()}</div><p class="saved-scan-feedback" data-scan-feedback role="status" ${scanSavedMessage?'':'hidden'}>${html(scanSavedMessage)}</p><div class="cashier-console870"><div class="station-display870"><small>Total due</small><strong data-station-input870>Ready</strong><div class="cashier-readout877"><b data-cashier-total877>${peso(total)}</b><small data-cashier-count877>${state.cart.reduce((s,x)=>s+x.qty,0)} pcs</small></div><span class="cashier-last877" data-cashier-last877 role="status">Ready for next item</span></div><div class="cashier-belt870" aria-hidden="true"><span></span><div data-belt-product877></div><i class="station-sweep870"></i></div></div><div class="cashier-search902"><div class="field"><label for="scanInput">Find or scan product</label><input id="scanInput" class="searchinput" value="${html(state.search)}" placeholder="Name or barcode" enterkeyhint="search" autocomplete="off"/></div><button type="button" class="btn outline" id="cameraScan" aria-label="Scan barcode">${uiIcon('barcode')}<span>Scan</span></button></div><div class="cashier-queue902">${queueMarkup871()}</div></div><div id="lookupMatches" class="cashier-products902" tabindex="0" role="region" aria-label="Approved products for quick add">${checkoutMatches623()}</div></section><button type="button" class="cart-dock860" id="cartDock860" aria-expanded="${cartSheet860}" aria-controls="cartPanel860">${uiIcon('checkout')}<span>Cart <b id="cartDockCount860">${state.cart.reduce((s,x)=>s+x.qty,0)} pcs</b></span><strong id="cartDockTotal860">${peso(total)}</strong><span aria-hidden="true">↑</span></button><button type="button" class="cart-scrim860" id="cartScrim860" aria-hidden="true" tabindex="-1"></button><section class="panel j410-cart cart-panel860" id="cartPanel860" aria-labelledby="cartHeading860"><div class="sectiontop"><h2 id="cartHeading860" data-cart-title877>Pushcart ${cartSerial860}</h2><button type="button" class="cart-close860" id="cartClose860" aria-label="Close pushcart">×</button><span class="tag" id="nativeCartCount623">${state.cart.reduce((s,x)=>s+x.qty,0)} pcs</span></div><div id="nativeCartLines623" class="cashier-cartlines902" tabindex="0" role="region" aria-label="Current cart products">${cartLines623()}</div><div class="cashier-payment902"><div class="total j410-cart-total" data-cart-total623="${total}"><span>Total due</span><span id="nativeCartTotal623">${peso(total)}</span></div><form id="checkoutForm"><div class="field"><label>Payment method</label><select name="method" id="paymentMethod"><option value="cash">Cash</option><option value="gcash">GCash — manually confirmed</option></select></div><div class="field"><label>Cash received (₱)</label><input type="number" step="0.01" min="0" name="received" value="${total.toFixed(2)}" required/></div><output id="checkoutBalance" class="checkout-balance" aria-live="polite">Change: ${peso(0)}</output><button class="btn" style="width:100%" ${state.cart.length?'':'disabled'}>Complete sale</button></form><p class="hints" style="margin-top:12px">Offline cash sales require confirmed payment. Stock updates after server validation.</p>${offlineSalesPanel()}</div></section></div>`}
function adaptiveProfile891(){const n=navigator,p=feedback892.get(state.user?.id);return adaptive891.profile({saveData:n.connection?.saveData||p.performance==='quiet',memory:n.deviceMemory??8,cores:n.hardwareConcurrency??8,connection:n.connection?.effectiveType,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,hidden:document.hidden})}
function syncAdaptive891(){const p=adaptiveProfile891();document.documentElement.dataset.livingEffects891=p.effects?'full':'reduced';const out=$('#livingDeviceStatus891');if(out)out.textContent=p.limited?'Lightweight presentation · background warming paused':'Adaptive presentation · '+p.samples+' timing samples'}
function livingFeedbackMarkup892(){const p=feedback892.get(state.user?.id);return '<section class="profile-security living-device892"><div><strong>Store feedback</strong><span>Optional sounds and supported device vibration.</span></div><label><input id="livingSound892" type="checkbox" '+(p.sound?'checked':'')+'> Scanner sound</label><label><input id="livingHaptic893" type="checkbox" '+(p.haptic?'checked':'')+'> Vibration feedback</label><label>Performance<select id="livingPerformance894"><option value="auto" '+(p.performance==='auto'?'selected':'')+'>Adaptive</option><option value="quiet" '+(p.performance==='quiet'?'selected':'')+'>Lightweight</option></select></label></section>'}
function bindLivingFeedback892(){const uid=state.user?.id,sound=$('#livingSound892'),haptic=$('#livingHaptic893'),mode=$('#livingPerformance894');if(!uid||!sound||!haptic||!mode)return;const save=()=>{if(state.user?.id!==uid||!state.profile)return;feedback892.set(uid,{sound:sound.checked,haptic:haptic.checked,performance:mode.value});feedback892.unlock(uid);syncAdaptive891()};sound.onchange=haptic.onchange=mode.onchange=save;syncAdaptive891()}
document.addEventListener('visibilitychange',()=>{if(state.profile)syncAdaptive891()});navigator.connection?.addEventListener?.('change',()=>{if(state.profile)syncAdaptive891()});
function profilePage(){return `<div class="profile-layout profile-v5 j331-settings premium-profile670 flow-profile700"><section class="panel profile-main signature-account951"><div class="signature-identity951"><div class="profile-hero j571-profile-hero"><div class="j571-avatar-wrap"><div class="profile-avatar">${avatarMarkup()}</div><label class="j571-photo-action" title="Change profile photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3"/></svg><input id="avatarUpload" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Change profile photo"/></label></div><div class="j571-profile-identity"><strong>${html(state.profile.full_name&&state.profile.full_name.toLowerCase()!==(state.user?.email||'').toLowerCase()?state.profile.full_name:owner()?'Owner account':'Staff account')}</strong><small title="${html(state.user?.email||'')}">${html(state.user?.email||'')}</small><span class="tag j571-role">${owner()?'Owner':'Staff'}</span></div></div><form id="updateProfileForm" class="profile-form"><div class="field"><label>Display name</label><input name="full_name" required minlength="2" maxlength="80" autocomplete="name" value="${html(state.profile.full_name||'')}"/></div><div class="field"><label>Bio</label><textarea name="bio" maxlength="280" rows="3" placeholder="About me">${html(state.profile.bio||'')}</textarea></div><div class="field"><label>Contact number</label><input type="tel" name="phone" maxlength="30" autocomplete="tel" value="${html(state.profile.phone||'')}" placeholder="Optional"/></div><div class="profile-actions"><button type="submit" class="btn">Save changes</button></div></form></div><div class="signature-settings951">${owner()?'<details class="profile-security jhb-export aura-secondary-disclosure"><summary>Catalog backup</summary><p>Catalog copy only, not a full database backup.</p><div class="smart-actions"><button type="button" class="btn outline" id="encryptedCatalog">Encrypted backup</button><label class="btn outline">Verify backup<input id="verifyCatalogBackup" type="file" accept=".json,application/json" hidden></label><button type="button" class="btn outline small" id="exportCatalog">Export JSON</button><a class="btn outline small" href="https://github.com/MAX0152003/johairahs-bakery-system/blob/main/docs/V260_DATABASE_RECOVERY.md" target="_blank" rel="noopener noreferrer">Full backup guide</a></div></details>':''}${displayPreferenceMarkup()}${themeControls()}${appearanceMarkup()}${deviceSettings630()}${livingFeedbackMarkup892()}<section class="profile-security j331-update"><div><strong>App version</strong><span>${html(currentAppVersion())}${document.querySelector('meta[name="app-release-channel"]')?.content==='preview'?' · Preview':''}</span></div><button type="button" class="btn outline" id="j331CheckUpdate">Check update</button><span id="j331UpdateStatus" role="status"></span></section><div class="profile-security j331-account"><div><strong>Account access</strong></div><button type="button" id="profileLogout" class="btn outline profile-logout-bottom">${uiIcon('logout')} Log out</button></div></div></section></div>`}
function pageBody(){if(state.offline&&state.page==='gcash')return gcashPage(owner(),selectedWorkspace(),true);if(state.offline&&owner()&&state.page==='products')return '<div class="notice">Saved catalog · Read-only · Prices last synced '+html(state.cacheAsOf?new Date(state.cacheAsOf).toLocaleString('en-PH'):'unknown')+'</div>'+catalogPage();if(state.offline&&owner()&&state.page==='sales')return offlineReportPage();if(state.offline&&owner()&&state.page==='smart')return '<div class="smart-grid">'+bakeryPlannerMarkup()+bakeryJournalMarkup()+'</div>';if(state.offline&&owner()&&['inventory','products','pricing','suppliers','compare'].includes(state.page))return offlineOwnerView()+(state.page==='inventory'?stockCountPanel():'');if(state.offline&&state.page==='receipts'&&owner())return offlineReceiptsPage();switch(state.page){case'gcash':return gcashPage(owner(),selectedWorkspace());case'discoveries':return discoveriesPage();case'admin':return adminDashboard();case'dashboard':return ownerDashboard();case'smart':return owner()?smartOperationsPage():lookupPage();case'products':return productsPage();case'catalog':return catalogPage();case'suppliers':return suppliersPage();case'receipts':return receiptsPage();case'pricing':return pricingPage();case'inventory':return inventoryPage()+stockCountPanel();case'compare':return comparePage();case'sales':return salesPage();case'lookup':return lookupPage();case'checkout':return checkoutPage();case'transactions':return transactionsPage();case'team':return teamPage();case'profile':return profilePage();default:return owner()?selectedWorkspace()==='admin'?adminDashboard():ownerDashboard():lookupPage()}}


function discoveryPhoto(p,size='review'){
 const url=displayCatalogPhotoUrl(p?.image_url);
 return /^https:\/\/[^\s]+$/i.test(url)?`<img class="discovery-photo ${size}" src="${html(url)}" alt="${html(p.product_name)}" loading="lazy" referrerpolicy="no-referrer"/>`:`<span class="discovery-photo ${size} photo-empty">${uiIcon('products')}</span>`;
}
function sameEstimateProduct(a,b){
 const ac=String(a.barcode||''),bc=String(b.barcode||'');
 if(/^\d{8,14}$/.test(ac)&&/^\d{8,14}$/.test(bc))return ac===bc;
 if(ac&&bc&&ac!==bc)return false;
 const pack=variantKey(a.pack_size||''),other=variantKey(b.pack_size||'');
 return Boolean(pack&&pack===other&&variantKey(a.product_name)===variantKey(b.product_name)&&variantKey(a.brand)===variantKey(b.brand));
}
function visibleProductReviews(){
 // Published/approved records belong in the permanent catalog, not the
 // review-work history list. Keep original database audit entries intact.
 const approved=d=>Boolean(approvedCatalogMatch(d,state.products));
 return state.discoveries.filter(d=>d.status!=='pending'&&d.hidden_from_review!==true&&
  !approved(d)&&!(state.staffEstimateRecords||[]).some(e=>sameEstimateProduct(d,e)));
}
function activeDiscovery(){const visible=visibleProductReviews();return visible.find(d=>d.id===state.selectedDiscovery)||visible.find(d=>d.status===state.discoveryFilter)||null}
function evidenceFor(id){return state.discoverySources.filter(s=>s.discovery_id===id).sort((a,b)=>String(b.price_date||'').localeCompare(String(a.price_date||''))||String(b.last_seen).localeCompare(String(a.last_seen)));}
function reviewForm(d){
 if(!d)return `<div class="review-empty"><span class="review-empty-icon">${uiIcon('discoveries')}</span><h3>No product selected</h3><p>Choose a discovered product to review its picture and sources.</p></div>`;
 const refs=evidenceFor(d.id);const matching=state.products.find(p=>d.barcode&&p.barcode===d.barcode||norm(p.name)===norm(d.product_name)&&norm(p.pack_size||'')===norm(d.pack_size||''));
 const editable=d.status==='pending';
 const compare=priceRefsFor(d,refs);
 const flagged=editable?savedMatchFlags(d):[];const candidates=editable?similarDiscoveryCandidates(d):[];
 const catalogMatches=editable?catalogDuplicateCandidates(d):[];
 const flaggedMarkup=flagged.length?`<div class="auto-match-alert"><div class="auto-match-title"><span>${uiIcon('discoveries')}</span><b>${flagged.length} potential duplicate${flagged.length>1?'s':''}</b></div><div class="auto-match-list">${flagged.map(f=>`<div class="auto-match-row"><div><strong>${html(f.item.product_name||f.item.name)}</strong><small>${html(f.item.pack_size||'Size not recorded')} · ${html(f.reason)} · ${f.score}%</small></div><button type="button" class="btn outline small" data-reviewmatch="${html(f.match_kind+':'+f.match_id)}">Review match</button></div>`).join('')}</div></div>`:'';
 const comparisonMarkup=compare.used.length?`<div class="price-compare-head"><b>Philippine price comparison</b>${compare.observations.length?`<span class="tag">${compare.observations.length} observed</span>`:''}${compare.suggested.length?`<span class="tag">${compare.suggested.length} suggested</span>`:''}</div>${compare.bigChange?`<div class="notice warning">Observed price changed ${compare.priceShift>0?'+':''}${compare.priceShift}% across dated observations. Verify packaging, location and retailer before relying on it.</div>`:''}`:'';
 return `<div class="review-detail-heading"><span class="eyebrow">${d.status==='published'?'PUBLISHED':d.status==='rejected'?'REJECTED':d.status==='merged'?'MERGED DUPLICATE':'AWAITING OWNER APPROVAL'}</span><span class="tag">${refs.length} source${refs.length===1?'':'s'}</span></div>
  ${flaggedMarkup}<div class="review-image-stage" id="reviewPhotoPreview">${discoveryPhoto(d,'large')}</div>
  <form id="discoveryEditForm" class="review-form stack" data-id="${d.id}">
   <div class="review-pair"><div class="field"><label>Product name</label><input name="product_name" required minlength="3" maxlength="180" value="${html(d.product_name)}" ${editable?'':'disabled'}/></div><div class="field"><label>Brand</label><input name="brand" maxlength="100" value="${html(d.brand||'')}" ${editable?'':'disabled'}/></div></div>
   <div class="review-pair"><div class="field"><label>Pack / Weight</label><input name="pack_size" maxlength="50" value="${html(d.pack_size||'')}" placeholder="60g / 1L" ${editable?'':'disabled'}/></div><div class="field"><label>Barcode</label><input name="barcode" inputmode="numeric" maxlength="20" value="${html(d.barcode||'')}" ${editable?'':'disabled'}/></div></div>
   <div class="review-pair"><div class="field"><label>Category</label><input name="category" maxlength="80" value="${html(d.category||'Grocery')}" ${editable?'':'disabled'}/></div><div class="field"><label>Unit</label><select name="unit" ${editable?'':'disabled'}>${['piece','pack','loaf','kg','bottle','sachet'].map(unit=>`<option value="${unit}" ${d.unit===unit?'selected':''}>${unit}</option>`).join('')}</select></div></div>
   <div class="field"><label>Description</label><textarea name="description" maxlength="400" rows="2" ${editable?'':'disabled'}>${html(d.description||'')}</textarea></div>
   <div class="field"><label>Product photo URL (HTTPS)</label><input name="image_url" type="url" maxlength="700" value="${html(displayCatalogPhotoUrl(d.image_url))}" placeholder="https://…" ${editable?'':'disabled'}/></div>
   ${editable?`<label class="btn outline small review-upload">${uiIcon('products')} Upload a better product picture<input type="file" id="reviewPhotoUpload" accept="image/png,image/jpeg,image/webp" hidden/></label>`:''}
   <div class="review-sources">${comparisonMarkup}<p>Compare exact pack sizes; references are not approved selling prices.</p>${refs.length?refs.map(ref=>`<div class="review-source"><div><b>${html(ref.source_name)}</b><small>${html(ref.price_kind||'Source reference')}${ref.source_location?' · '+html(ref.source_location):''}${ref.price_date?' · '+fmtDate(ref.price_date):' · Undated'} · ${html(priceFreshness({date:ref.price_date}).name)}${!ref.source_location?' · Location unknown':''}</small><a href="${html(ref.price_source_url||ref.source_url)}" rel="noopener noreferrer" target="_blank">View original source</a></div><strong>${ref.reference_price?peso(ref.reference_price):'No PHP price'}</strong></div>`).join(''):'No linked sources.'}</div>
   ${candidates.length?`<div class="duplicate-candidates"><strong>Possible duplicate discoveries</strong><p>Confirm exact brand and size before merging.</p>${candidates.map(c=>`<div class="duplicate-row">${discoveryPhoto(c.item,'thumb')}<span><b>${html(c.item.product_name)}</b><small>${html(c.item.pack_size||'Unknown size')} · ${c.score}% name match</small></span><button type="button" class="btn outline small" data-mergedraft="${c.item.id}">Merge into this</button></div>`).join('')}</div>`:''}
   ${catalogMatches.length?`<div class="notice warning"><strong>Similar approved catalog items:</strong> ${catalogMatches.map(c=>`${html(c.item.name)}${c.item.pack_size?' ('+html(c.item.pack_size)+')':''}`).join(', ')}. Check before publishing a duplicate.</div>`:''}
   ${matching?`<div class="notice warning">Already resembles <b>${html(matching.name)}</b> in your catalog. Avoid publishing a duplicate.</div>`:''}
   ${editable?`<div class="review-publish"><div class="review-pair"><div class="field"><label>Store SKU</label><input name="sku" pattern="[A-Za-z0-9][A-Za-z0-9_-]+" minlength="2" maxlength="65" value="${html(d.proposed_sku||'WEB-'+d.id.slice(0,8).toUpperCase())}" required/></div><div class="field"><label>Owner selling price (₱)</label><input type="number" inputmode="decimal" min="0.01" max="200000" step="0.01" name="approved_price" value="${html(d.proposed_price??'')}" placeholder="0.00" required/></div></div>
   <label class="review-confirm"><input id="verifyProductBeforePublish" type="checkbox"/> I verified the exact product, pack size and price.</label>
   <div class="review-actions"><button type="button" id="saveDiscoveryDraft" class="btn outline">Save draft</button><button type="button" id="publishDiscovery" class="btn">Approve & publish</button><button type="button" id="rejectDiscovery" class="btn light">Reject</button></div></div>`:
    `<p class="notice">${d.status==='merged'?'Merged into the preferred product.':d.status==='rejected'?'Rejected by the Owner.':'Published in the catalog.'}</p>`}
  </form>`;
}
function reviewHistoryMarkup(){
 const visible=visibleProductReviews();
 const filtered=visible.filter(d=>d.status===state.discoveryFilter);
 const clearedTab=['published','rejected','merged'].includes(state.discoveryFilter);
 const current=activeDiscovery();
 return `<section class="product-review-history"><h3>Review history</h3><div class="discovery-layout"><section class="panel discovery-list-panel"><div class="review-toolbar"><div class="review-filters">${[['published','Published'],['rejected','Rejected'],['merged','Merged']].map(([key,label])=>`<button type="button" class="review-filter ${state.discoveryFilter===key?'active':''}" data-reviewfilter="${key}">${label}</button>`).join('')}</div>${clearedTab?`<button type="button" id="clearProductReviewHistory" class="btn outline small review-clear-all" ${filtered.length?'':'disabled'} title="Hide completed records from this review tab">${uiIcon('trash')} Clear all</button>`:''}</div>
  ${filtered.length?`<div class="discovery-list">${filtered.map(d=>`<div class="review-list-row"><button type="button" class="discovery-item ${current?.id===d.id?'active':''}" data-discovery="${d.id}">${discoveryPhoto(d,'thumb')}<span class="discovery-copy"><strong>${html(d.product_name)}</strong><small>${html([d.brand,d.pack_size].filter(Boolean).join(' · ')||'Check details')}</small><small>${d.times_seen} search match${d.times_seen===1?'':'es'} · ${fmtDate(d.last_seen)}</small>${d.status==='pending'&&matchFlagCount(d)?`<small class="discovery-flag-badge">${matchFlagCount(d)} possible match${matchFlagCount(d)>1?'es':''}</small>`:''}</span><span class="discovery-arrow">›</span></button><button type="button" class="review-item-delete" data-deletereview="${d.id}" title="Remove this completed review from the list" aria-label="Delete ${html(d.product_name)} from this review list">${uiIcon('trash')}<span>Delete</span></button></div>`).join('')}</div>`:`<div class="review-empty"><span class="review-empty-icon">${uiIcon('discoveries')}</span><h3>${state.discoveryFilter==='pending'?'Nothing waiting for review':'No products here'}</h3><p>Nothing in this review tab.</p></div>`}</section>
  <section class="panel discovery-detail-panel" id="discoveryDetail">${reviewForm(current)}</section></div></section>`;
}
function discoveriesPage(){
 return '<div class="j330-review-workspace signature-review951"><div data-staff-estimate-mount></div></div>';
}
function refreshReviewHistoryPanel(){
 const previous=$('.product-review-history');
 if(!previous)return;
 const scrollY=window.scrollY;
 previous.outerHTML=reviewHistoryMarkup();
 bindDiscoveryActions();
 requestAnimationFrame(()=>window.scrollTo({top:scrollY,left:0,behavior:'instant'}));
}

async function saveDiscoveryFields(formElement){
 const d=activeDiscovery();if(!d||d.status!=='pending')throw Error('Select a pending product');
 const f=form(formElement),url=String(f.image_url||'').trim(),barcode=String(f.barcode||'').trim();
 if(url&&!/^https:\/\/[^\s]+$/i.test(url))throw Error('Product photo must use HTTPS');
 if(deprecatedFactsPhoto(url))throw Error('Community-sourced Open Facts photos are no longer accepted.');
 if(barcode&&!/^\d{8,14}$/.test(barcode))throw Error('Barcode must contain 8–14 digits, or be left empty');
 const price=String(f.approved_price||'').trim(),sku=String(f.sku||'').trim();
 if(price && (!(Number(price)>0)||Number(price)>200000))throw Error('Enter a valid selling price');
 if(sku&&!/^[A-Za-z0-9][A-Za-z0-9_-]{1,64}$/.test(sku))throw Error('SKU must use 2–65 letters, numbers, underscores or hyphens');
 const fields={product_name:f.product_name.trim(),brand:f.brand.trim(),pack_size:f.pack_size.trim(),barcode:barcode||null,category:f.category.trim()||'Grocery',unit:f.unit,description:f.description.trim(),image_url:url||null,proposed_sku:sku||null,proposed_price:price?Math.round(Number(price)*100)/100:null};
 const {data,error}=await db.from('product_discoveries').update(fields).eq('id',d.id).select('*').single();if(error)throw error;
 state.discoveries=state.discoveries.map(x=>x.id===d.id?data:x);return data;
}
async function uploadDiscoveryPhoto(file){
 if(!owner())throw Error('Owner access required');
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880)throw Error('Choose a JPG, PNG or WebP under 5 MB');
 const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';
 const name=state.user.id+'/'+crypto.randomUUID()+'.'+ext;
 const {error}=await db.storage.from('product-review-photos').upload(name,file,{upsert:false,contentType:file.type});if(error)throw error;
 const url=db.storage.from('product-review-photos').getPublicUrl(name).data.publicUrl;
 const field=$('#discoveryEditForm [name=image_url]');if(field)field.value=url;
 const stage=$('#reviewPhotoPreview');if(stage)stage.innerHTML=`<img class="discovery-photo large" alt="Owner uploaded product photo" src="${html(url)}"/>`;
 const product={name:$('#discoveryEditForm [name=product_name]')?.value||'',pack_size:$('#discoveryEditForm [name=pack_size]')?.value||''};
 const preview=await processUploadedProductPhoto(file,product,()=>Boolean(stage?.isConnected&&field?.value===url));
 if(preview.transparent&&stage?.isConnected&&field?.value===url){const visual=URL.createObjectURL(preview.blob),img=stage.querySelector('img');if(img){img.addEventListener('load',()=>URL.revokeObjectURL(visual),{once:true});img.addEventListener('error',()=>URL.revokeObjectURL(visual),{once:true});img.src=visual;}}
 warn(preview.transparent?'Photo uploaded and checked. Save the draft or publish to use it.':'Original uploaded safely. Automatic catalog repair will retry after approval.',true);
}
function openDiscoveryMatch(kind,id){
 const current=activeDiscovery();const target=kind==='catalog'?state.products.find(x=>x.id===id):state.discoveries.find(x=>x.id===id);
 if(!current||!target)return warn('This match is no longer available.');
 const match=state.discoveryMatches.find(m=>m.discovery_id===current.id&&m.match_kind===kind&&m.match_id===id);
 const modal=document.createElement('div');modal.className='modalcover';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Compare product matches');
 const side=(item,isCatalog)=>`<div class="match-comparison"><span class="tag ${isCatalog?'ok':''}">${isCatalog?'Approved catalog':'Review draft'}</span>${isCatalog?photo(item,'medium'):discoveryPhoto(item,'review')}<b>${html(item.product_name||item.name)}</b><small>${html(item.pack_size||'Unknown size')}</small><small>${html(item.barcode||'No barcode')}</small></div>`;
 modal.innerHTML=`<section class="modal match-dialog"><div class="sectiontop"><h2>Review possible match</h2><button type="button" class="btn outline small" id="closeMatch">Close</button></div><div class="match-compare-grid">${side(current,false)}${side(target,kind==='catalog')}</div><p class="muted">${html(match?.reason||'Compare exact product variant, weight and barcode before merging or publishing.')}. Exact matches merge automatically; uncertain matches require Owner review.</p><div class="layout-actions">${kind==='draft'?'<button type="button" class="btn" id="inspectMatch">Open matching draft</button>':'<button type="button" class="btn" id="inspectMatch">View approved product</button>'}<button type="button" class="btn outline" id="keepBothMatch">Keep reviewing</button></div></section>`;
 document.body.append(modal);const close=()=>modal.remove();modal.querySelector('#closeMatch').onclick=close;modal.querySelector('#keepBothMatch').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};
 modal.querySelector('#inspectMatch').onclick=()=>{close();if(kind==='draft'){state.selectedDiscovery=id;render();document.querySelector('#discoveryDetail')?.scrollIntoView({behavior:'smooth',block:'nearest'})}else{state.page='products';state.search=target.name;render();}};
}
function bindDiscoveryActions(){
 document.querySelectorAll('[data-reviewmatch]').forEach(b=>b.onclick=()=>{const [kind,id]=b.dataset.reviewmatch.split(':');openDiscoveryMatch(kind,id)});
 document.querySelectorAll('[data-reviewfilter]').forEach(b=>b.onclick=()=>{state.discoveryFilter=b.dataset.reviewfilter;state.selectedDiscovery=null;refreshReviewHistoryPanel()});
 document.querySelectorAll('[data-deletereview]').forEach(b=>b.onclick=()=>{
  if(!owner()||state.offline||state.busy)return;
  const record=state.discoveries.find(item=>item.id===b.dataset.deletereview);
  if(!record||!['published','rejected','merged'].includes(record.status))return;
  if(!confirm('Delete "'+record.product_name+'" from the '+record.status+' list?\n\nThis hides the entry while preserving catalog and audit records.'))return;
  void task(async()=>{
   const {data,error}=await db.rpc('hide_completed_review_record',{p_id:record.id});
   if(error)throw error;
   if(!data?.hidden)throw Error('Review removal could not be confirmed');
   state.discoveries=state.discoveries.map(row=>row.id===record.id?{...row,hidden_from_review:true}:row);
   if(state.selectedDiscovery===record.id)state.selectedDiscovery=null;
   refreshReviewHistoryPanel();warn('Review entry removed',true);
  });
 });
 $('#clearProductReviewHistory')?.addEventListener('click',()=>{
  const status=state.discoveryFilter;
  if(!owner()||!['published','rejected','merged'].includes(status))return;
  const count=visibleProductReviews().filter(d=>d.status===status).length;
  if(!count)return;
  const label=status==='published'?'Published':status==='rejected'?'Rejected':'Merged';
  if(!confirm('Clear all '+count+' '+label+' review record'+(count===1?'':'s')+' from this list?\n\nApproved catalog products and review history will be kept.'))return;
  task(async()=>{
   const {data,error}=await db.rpc('clear_product_review_history',{p_status:status});
   if(error)throw error;
   state.selectedDiscovery=null;
   state.discoveries=state.discoveries.map(row=>row.status===status?{...row,hidden_from_review:true}:row);
   refreshReviewHistoryPanel();
   warn((Number(data)||0)+' '+label.toLowerCase()+' record'+(Number(data)===1?'':'s')+' cleared from view.',true);
  });
 });
 document.querySelectorAll('[data-discovery]').forEach(b=>b.onclick=()=>{state.selectedDiscovery=b.dataset.discovery;refreshReviewHistoryPanel();if(innerWidth<820)$('#discoveryDetail')?.scrollIntoView({behavior:'smooth',block:'nearest'})});
 $('#ackReviewAlerts')?.addEventListener('click',()=>task(async()=>{const {data,error}=await db.rpc('mark_review_alerts_read');if(error)throw error;state.reviewLastRead=data;render();warn('Review alerts marked as read',true)}));
 document.querySelectorAll('[data-mergedraft]').forEach(b=>b.onclick=()=>task(async()=>{
  const from=activeDiscovery(),to=state.discoveries.find(d=>d.id===b.dataset.mergedraft);
  if(!from||!to||from.status!=='pending'||to.status!=='pending')throw Error('Choose pending drafts to merge');
  if(!confirm(`Merge "${from.product_name}" into "${to.product_name}"? Confirm these are the same brand, size and product. This keeps both records for audit.`))return;
  const {error}=await db.rpc('merge_discovered_products',{p_keep:to.id,p_merge:from.id});if(error)throw error;
  state.selectedDiscovery=to.id;warn('Duplicates merged. All sources retained.',true);await load();
 }));
 $('#reviewPhotoUpload')?.addEventListener('change',e=>{const file=e.currentTarget.files?.[0];if(file)task(()=>uploadDiscoveryPhoto(file))});
 $('#discoveryEditForm [name=image_url]')?.addEventListener('input',e=>{const val=e.target.value.trim();const stage=$('#reviewPhotoPreview');if(stage){stage.innerHTML=/^https:\/\/[^\s]+$/i.test(val)?`<img class="discovery-photo large" src="${html(val)}" alt="Product photo preview"/>`:'<div class="review-image-placeholder">No image selected</div>';}});
 $('#saveDiscoveryDraft')?.addEventListener('click',()=>task(async()=>{const f=$('#discoveryEditForm');if(!f)return;await saveDiscoveryFields(f);warn('Draft changes saved',true);await load()}));
 $('#publishDiscovery')?.addEventListener('click',()=>task(async()=>{const f=$('#discoveryEditForm');if(!f||!f.reportValidity())return;if(!$('#verifyProductBeforePublish')?.checked)throw Error('Verify the package and price before publishing');
  if(!confirm('Publish this approved product to the selling catalog?'))return;
  const updated=await saveDiscoveryFields(f);
  const {data,error}=await db.rpc('publish_discovered_product',{p_id:updated.id,p_sku:updated.proposed_sku,p_approved_price:updated.proposed_price});if(error)throw error;
  state.discoveryFilter='pending';state.selectedDiscovery=null;warn('Product published to the store catalog',true);await load();}));
 $('#rejectDiscovery')?.addEventListener('click',()=>{if(!confirm('Reject this draft? Its sources will remain for audit.'))return;task(async()=>{const d=activeDiscovery();const{error}=await db.rpc('review_discovered_product',{p_id:d.id,p_action:'reject'});if(error)throw error;state.selectedDiscovery=null;warn('Draft rejected',true);await load()})});
 $('#reopenDiscovery')?.addEventListener('click',()=>task(async()=>{const d=activeDiscovery();const{error}=await db.rpc('review_discovered_product',{p_id:d.id,p_action:'reopen'});if(error)throw error;state.discoveryFilter='pending';state.selectedDiscovery=d.id;await load()}));
}

function staffAvatar869(p){
 const fallback='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>';
 const url=avatarUrl(p);return fallback+(url?'<img data-team-avatar869 src="'+html(url)+'" alt="" loading="lazy" decoding="async">':'');
}
document.addEventListener('error',e=>{if(e.target?.matches?.('img[data-team-avatar869]'))e.target.hidden=true},true);
function teamPage(){const staff=state.team.filter(p=>p.role==='staff');const invites=state.staffInvites;return `<div class="op382-workspace op382-team j363-team signature-people951">${operationMetrics([['Active Staff',staff.filter(s=>s.active).length],['Deactivated',staff.filter(s=>!s.active).length],['Invitations',invites.length]])}<section class="panel op382-team-roster" data-op-workspace><div class="sectiontop"><h2>Staff accounts</h2></div><div class="op382-filter"><input type="search" data-op-query placeholder="Find Staff member" aria-label="Search Staff"><select data-op-filter aria-label="Staff status"><option value="all">All accounts</option><option value="active">Active</option><option value="inactive">Deactivated</option></select><span data-op-count role="status"></span></div><p class="section-subtitle">Staff cannot access supplier costs or profit reports. Refunds require Owner approval.</p><details class="luxe-permissions980"><summary>Staff workspace access</summary><div class="luxe-linked-products980">${pagesFor('staff',workspaceFor('staff')).map(key=>'<span>'+html(title[key]||key)+'</span>').join('')}</div><small>Configured navigation only; existing backend permissions remain authoritative.</small></details>${staff.length?`<div class="team-list">${staff.map(p=>`<div class="team-member person-station860" data-op-entry="${html(p.full_name)}" data-op-status="${p.active?'active':'inactive'}" data-op-id="${html(p.user_id)}"><div class="team-avatar">${staffAvatar869(p)}</div><div class="grow"><b>${html(p.full_name)}</b><small>${p.active?'Active':'Deactivated'} · Joined ${fmtDate(p.created_at)}</small></div><button type="button" class="btn outline small" data-staffactive="${p.user_id}" data-activeto="${!p.active}">${p.active?'Deactivate':'Reactivate'}</button></div>`).join('')}</div>`:empty('No Staff yet','Generate a one-time code and share it privately with a Staff member.')}</section><section class="panel op382-team-invite"><h2>Invite Staff</h2><p class="section-subtitle">Each code activates one verified Staff account and expires after 7 days. Never share the Owner setup code.</p><button type="button" id="generateStaffCode" class="btn">+ Generate invitation code</button>${state.newStaffCode?`<div class="invite-result"><label>NEW CODE — COPY NOW</label><div class="invite-code"><code>${html(state.newStaffCode)}</code><button type="button" id="copyStaffCode" class="btn light small">Copy</button></div><small>Share privately. The plaintext code is only shown here until you leave this page.</small></div>`:''}<div class="divider"></div><h3>Invitations</h3>${invites.length?invites.map(x=>{const status=x.used_at?'Used':x.revoked_at?'Revoked':new Date(x.expires_at)<=new Date()?'Expired':'Available';return `<div class="cartline"><div><b>${status}</b><br><span class="muted">Created ${fmtDate(x.created_at)} · Expires ${fmtDate(x.expires_at)}</span></div>${status==='Available'?`<button type="button" class="btn outline small" data-revokeinvite="${x.id}">Revoke</button>`:`<span class="tag ${status==='Used'?'ok':'warn'}">${status}</span>`}</div>`}).join(''):empty('No invitations created','Generate a code to invite your first Staff member.')}</section><section class="panel refund-code-card op382-team-security"><span class="eyebrow">REFUND PERMISSIONS</span><h2>Owner approval code</h2><p class="section-subtitle">Staff must enter this code to refund a sale. Choose a separate strong code (10+ characters with letters and numbers). Never reuse your account password.</p><span class="tag ${state.refundCodeConfigured?'ok':'warn'}">${state.refundCodeConfigured?'Code configured':'Code not set'}</span><form id="refundCodeForm" class="stack" style="margin-top:15px"><div class="field"><label>Set or replace refund approval code</label><input name="code" type="password" minlength="10" maxlength="128" autocomplete="off" required placeholder="Private refund approval code"/></div><div class="field"><label>Confirm code</label><input name="confirm_code" type="password" minlength="10" maxlength="128" required autocomplete="off"/></div><button class="btn" type="submit">Save private refund code</button></form><p class="hints">Code is securely hashed and cannot be viewed after saving. Incorrect attempts are rate-limited.</p></section></div>`}
/* Public product references are proposals, never direct catalog changes. */
function addProductEstimate(opener,seed,term=''){
 if(!state.user||!state.profile)return warn('Sign in to add an estimate.');
 const uid=state.user.id,epoch=authRefreshVersion;
 openProductProposal({db,user:state.user,catalog:state.products,notify:message=>{warn(message,true);void refreshOfflineReadiness();},seed,term,opener,offline:()=>state.offline||!navigator.onLine,saveOffline:saveEstimateDraft,accountCurrent:()=>state.user?.id===uid&&authRefreshVersion===epoch&&Boolean(state.profile)});
}
document.addEventListener('click',event=>{
 const manual=event.target.closest('[data-manual-estimate]');
 if(manual)return addProductEstimate(manual,null,publicSearchTerm());
 const button=event.target.closest('#proposePublicReference');
 if(!button)return;
 const ref=state.externalResults[Number(button.closest('[data-public-detail]')?.dataset.publicDetail)];
 if(ref)addProductEstimate(button,{...ref,staff_estimate:state.staffEstimate});
});
window.addEventListener('jhb:staff-estimates-reviewed',refreshStaffEstimateQueue);
let lastRenderedPage=null,lastRenderedOffline=null,lastNavScrollTop=0,lastSidebarScrollTop=0;
const uiScroll=createScrollMemory();let previousUiScope='',previousUiPage='',uiRenderGeneration=0;
const nativeTabs610=createTabMemory();
let launchShortcut630=shortcutIntent630(location.href),launchScan630=false;
installDeviceEvents630();
function applyLaunchShortcut630(){if(!launchShortcut630||!state.profile)return;const intent=launchShortcut630;launchShortcut630='';const result=resolveShortcut630(intent,{role:state.profile.role,workspace:selectedWorkspace(),allowed:pagesFor,offlineAllowed:page=>!state.offline||allowedOfflinePage(page,owner())});if(result){state.workspace=result.workspace;state.page=result.page;launchScan630=result.scan;}try{const u=new URL(location.href);u.searchParams.delete('open');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch{}}
const nativeDrafts623=createNativeDrafts({getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v),removeItem:k=>sessionStorage.removeItem(k)});
let warmCatalogAt623=0,photoMountFrame623=0;
function warmNavigation623(page){if(!['products','catalog','lookup'].includes(page)||!state.profile||state.offline||!navigator.onLine||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')||Date.now()-warmCatalogAt623<120000||!state.products.length)return;warmCatalogAt623=Date.now();const scope=nativeScope610();idleWarm623({current:()=>scope===nativeScope610()&&!nativeBlocked610()&&!document.hidden&&!['checkout','gcash','receipts'].includes(state.page),work:refreshCatalogLight});}
function bindDraft623(el,kind){if(!el||!owner()||!nativeScope610()||el.dataset.draftBound623)return;const scope=nativeScope610();el.dataset.draftBound623='1';const saved=nativeDrafts623.read(scope,kind);if(saved){for(const [k,v] of Object.entries(saved)){const field=el.elements.namedItem(k);if(field&&field.type!=='file')field.value=v;}if(kind==='product'&&saved.name){const panel=$('#productform');if(panel)panel.hidden=false;$('#toggleProduct')?.setAttribute('aria-expanded','true');}}const save=()=>{if(scope===nativeScope610())nativeDrafts623.save(scope,kind,Object.fromEntries(new FormData(el)));};el.addEventListener('input',save);el.addEventListener('change',save);}
const nativeScope610=()=>state.profile&&state.user?.id?state.user.id+'|'+selectedWorkspace():'';
const nativeAllowed610=page=>Boolean(state.profile&&pagesFor(state.profile.role,selectedWorkspace()).includes(page)&&(!state.offline||allowedOfflinePage(page,owner())));
const nativeBlocked610=()=>state.busy||state.scanning||Boolean(document.querySelector('dialog[open],.modalcover'));
function nativeNavigate610(destination){
 if(!nativeAllowed610(destination)||nativeBlocked610())return false;
 if(state.page==='receipts'&&destination!==state.page&&[...($('#addReceipt')?.querySelectorAll('input[type=file]')||[])].some(f=>f.files?.length)&&!confirm('The selected receipt file has not been saved. Leave this page? Your text fields are retained, but you may need to select the file again.'))return false;
 const account=state.user?.id,scope=nativeScope610();
 const change=()=>{if(state.user?.id!==account)return;nativeTabs610.save(scope,state.page,state);state.page=destination;state.search='';state.lookup=null;scanSavedMessage='';externalStatus='';state.externalLoading=false;state.externalError='';state.referenceIndex=null;state.staffEstimate=null;state.mobileNavOpen=false;state.newStaffCode=null;state.externalResults=[];state.externalQuery='';state.discoverySaveNotice='';onlineController?.abort();clearTimeout(onlineTimer);if(state.scanPreviewUrl){URL.revokeObjectURL(state.scanPreviewUrl);state.scanPreviewUrl=null;}state.scanPhotoFile=null;nativeTabs610.restore(scope,destination,state);render();if(state.page==='catalog')schedulePublicSearch(state.staffCatalogSearch);if(state.page==='lookup'&&state.search.trim())schedulePublicSearch(state.search);if(state.page==='lookup'&&state.products.length)void refreshCatalogLight();else if(['lookup','checkout','dashboard','discoveries'].includes(state.page))void load()};
 navigateWithMotion(change);return true;
}
// In-app navigation stays on one browser history entry so iOS back-swipe does not compete with the sidebar.
installNativeKeyboard();
// Signed-in display layer. Existing role checks, roster actions and catalog photos remain authoritative.
function mountReviewRail1015(){
 if(!state.profile||!state.user?.id)return;
 document.querySelector('#app > .interiors1014')?.setAttribute('data-rails-workspace1015','');
 const page=state.page, account=state.user.id, mode=selectedWorkspace();
 let place=null, kind='', heading='', caption='', rows=[];
 if(page==='catalog'&&!owner()&&mode==='staff'){
  place=document.querySelector('[data-rack864=staff] > .rebirth-stage950'); if(!place)return;
  kind='catalog';heading='Featured products';caption='Swipe or select a product to inspect it.';
  let selection;try{selection=JSON.parse(place.parentElement.dataset.rows864||'[]')}catch{return}
  for(const record of selection){
   const product=productBy(record.id);if(!product||product.active===false||product.merged_into)continue;
   const chosen=selectedApprovedPhoto(product), image=strictCatalogVisual(product,chosen.url,chosen.backup||'',Boolean(chosen.id));
   if(!image)continue;
   const views=photoGallery(product), angle=label=>{const pic=views.find(x=>x.angle===label);return pic&&strictCatalogVisual(product,pic.url,'',true)||undefined;};
   rows.push({id:product.id,name:record.name,image,backImage:angle('back'),sideImage:angle('side'),tag:record.price,details:[record.size,record.category].filter(Boolean)});
   if(rows.length===8)break;
  }
 }else if(page==='team'&&owner()&&pagesFor(state.profile.role,mode).includes('team')){
  place=document.querySelector('.op382-team-roster .op382-filter');if(!place)return;
  kind='team';heading='Staff badges';caption='These badges are for display only.';
  rows=state.team.filter(p=>p.role==='staff'&&p.active).slice(0,8).map(p=>({id:String(p.user_id),name:p.full_name&&!p.full_name.includes('@')?p.full_name:'Staff member',role:'Staff',image:avatarUrl(p)||'',team:'Johairah’s',bio:'Active staff account',tone:2}));
 }else if(page==='profile'||page==='checkout'){
  place=document.querySelector(page==='checkout'?'.signature-mast951 .top-actions':'.signature-identity951 .profile-hero');if(!place)return;
  const role=owner()?'Owner':'Staff';
  kind=page==='checkout'?'cashier':'profile';heading=page==='checkout'?'Cashier badge':'My badge';caption='Flip your badge to view your role.';
  rows=[{id:account,name:state.profile.full_name&&!state.profile.full_name.includes('@')?state.profile.full_name:role,role,image:avatarUrl(state.profile)||'',team:'Johairah’s',bio:role+' workspace',tone:owner()?1:2}];
 }
 if(kind==='cashier'){
  if(place.querySelector('[data-cashier-badge1015]'))return;
  const trigger=document.createElement('button');trigger.type='button';trigger.className='j450-command-trigger';trigger.dataset.cashierBadge1015='';
  trigger.setAttribute('aria-label','Cashier badge');trigger.setAttribute('aria-haspopup','dialog');trigger.title='Cashier badge';trigger.innerHTML=uiIcon('profile');
  place.prepend(trigger);
  trigger.addEventListener('click',()=>{
   if(state.user?.id!==account||state.page!=='checkout'||!trigger.isConnected||place.querySelector('dialog[data-cashier-badge-dialog1015]'))return;
   const dialog=document.createElement('dialog');dialog.dataset.cashierBadgeDialog1015='';dialog.setAttribute('aria-label','Cashier operator badge');
   const close=document.createElement('button');close.type='button';close.textContent='Close';close.className='btn outline small';
   const host=document.createElement('bakery-rail1015');host.dataset.appRail1015='cashier';host.hidden=true;
   dialog.append(close,host);place.append(dialog);
   close.addEventListener('click',()=>dialog.close());
   dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus()},{once:true});
   dialog.showModal();close.focus();
   import('/react-rails/bakery-rails.mjs?v=104900').then(({mountRail})=>{
    if(host.isConnected&&state.user?.id===account&&state.page==='checkout'){
     host.hidden=false;mountRail(host,{kind:'profile',heading,caption,items:rows});
    }
   }).catch(()=>{if(dialog.open)dialog.close()});
  });
  return;
 }
 if(!place||!rows.length||place.previousElementSibling?.dataset.appRail1015===kind)return;
 const host=document.createElement('bakery-rail1015');host.dataset.appRail1015=kind;
 place.before(host);
 import('/react-rails/bakery-rails.mjs?v=104900').then(({mountRail})=>{
  if(host.isConnected&&state.user?.id===account&&state.page===page&&selectedWorkspace()===mode)
   mountRail(host,{kind,heading,caption,items:rows});
 }).catch(()=>host.remove());
}
function render(){
 clearStoreNotice($('#storeNoticeStatus'));
 reconcileCustomerDisplay();
 const appRoot=document.querySelector('#app');if(!appRoot)return;disposeStations870();disposeWorkspace780();disposeCinematic800();disposeScenes840();const started630=performance.now();syncAdaptive891();applyLaunchShortcut630();
 if(state.profile&&!owner()&&['admin','dashboard'].includes(state.page))state.page='lookup';
 if(state.profile&&state.user?.id&&allowedOfflinePage(state.page,owner()))rememberOfflinePage(state.user.id,state.page);
 const samePage=lastRenderedPage===state.page,oldY=Math.max(window.scrollY,$('#mainContent')?.scrollTop||0),renderGeneration=++uiRenderGeneration,scope=state.profile?String(state.user?.id||'')+'|'+selectedWorkspace():'';if(scope!==previousUiScope){uiScroll.clear();previousUiPage='';previousUiScope=scope;}if(scope&&previousUiPage&&previousUiPage!==state.page)uiScroll.remember(previousUiPage,oldY);const restoreY=samePage?oldY:uiScroll.get(state.page);previousUiPage=scope?state.page:'';
 const oldNav=$('#mainSidebar .nav'),oldSidebar=$('#mainSidebar');
 if(oldNav)lastNavScrollTop=oldNav.scrollTop;
 if(oldSidebar)lastSidebarScrollTop=oldSidebar.scrollTop;
 const active=document.activeElement;
 const inputId=['scanInput','filterProducts','staffCatalogSearch'].includes(active?.id)?active.id:'';
 const selection=inputId&&[active.selectionStart,active.selectionEnd];
 try{appRoot.innerHTML=!state.profile?authView():shell(pageBody());associateLabels896(appRoot);}
 catch(error){
  console.error('Johairahs page render',error);
  appRoot.innerHTML='<main class="recovery-panel" role="alert"><h2>Unable to show this page</h2><p>Your store records are safe.</p><button class="btn" id="recoverPage">Open lookup</button></main>';
  $('#recoverPage')?.addEventListener('click',()=>{state.page='lookup';lastRenderedPage=null;render()});
  return;
 }
 lastRenderedPage=state.page;lastRenderedOffline=state.offline;
 if(!samePage&&state.profile)enterWorkspace780(appRoot,motionAllowed);if(!state.profile&&!appRoot.dataset.authScene780){appRoot.dataset.authScene780='1';animateAuth780(appRoot,motionAllowed)}if(state.profile)delete appRoot.dataset.authScene780;animateOverview(document,!samePage);
 const newNav=$('#mainSidebar .nav'),newSidebar=$('#mainSidebar');
 if(newNav)newNav.scrollTop=lastNavScrollTop;
 if(newSidebar)newSidebar.scrollTop=lastSidebarScrollTop;
 bindLogin854();bind();mountReviewRail1015();try{playOpening850(appRoot,motionAllowed);mountWorkspace780(appRoot.querySelector('.interactive-ui780'),{page:state.page,canAnimate:motionAllowed});mountCinematic800(appRoot.querySelector('.cinematic-ui800'),motionAllowed);mountScenes840(appRoot.querySelector('.editorial-ui840'),{page:state.page,canAnimate:motionAllowed,entry:!samePage});bindShelves840(appRoot.querySelector('.flow-cashier700'));mountStations870(appRoot.querySelector('.station-world870'),{page:state.page,canAnimate:motionAllowed,entry:!samePage});}catch(error){console.warn('Optional visual effects unavailable',error);}if(owner()&&state.page==='smart'&&!state.offline){const uid=state.user?.id;void mountPreorders({db,uid,current:()=>owner()&&state.user?.id===uid&&state.page==='smart',online:()=>!state.offline&&navigator.onLine,notify:warn})}bindOfflineReadiness();bindBakeryPlanner();bindStockCountPanel();if(owner()&&state.page==='smart')void bindBakeryJournal({db,uid:state.user.id,isActive:uid=>state.user?.id===uid&&owner(),isOnline:()=>!state.offline&&navigator.onLine,products:state.products.filter(p=>p.active!==false&&/ingredients|rice & grains|dairy & chilled|eggs & fresh/i.test(categoryOf(p))).map(p=>({name:p.name,pack:p.pack_size||p.unit||'',unit:p.unit||'',stock:state.stock.some(s=>s.product_id===p.id)?stockOf(p.id):null,cost:state.costs.some(s=>s.product_id===p.id)?costOf(p.id):null})),notify:warn});document.querySelectorAll('[data-workspace-switch]').forEach(b=>b.onclick=switchWorkspace);if(owner()&&state.page==='dashboard'&&selectedWorkspace()==='owner'){const uid=state.user?.id;void mountGCashOverview(db,()=>owner()&&state.user?.id===uid&&state.page==='dashboard'&&selectedWorkspace()==='owner'&&!state.offline);}observeCatalogPhotos();savedBarcodeScans.mount();if(state.page==='gcash'&&state.profile)mountGCash({db,isOwner:owner(),userId:state.user.id,workspace:selectedWorkspace(),offline:state.offline});
 if(state.profile&&!$('#editExistingProduct')){
  requestAnimationFrame(()=>{if(renderGeneration===uiRenderGeneration&&!$('#editExistingProduct'))window.scrollTo({top:restoreY,left:0,behavior:'instant'})});
 }
 const search=inputId&&document.getElementById(inputId);
 if(search&&selection){search.focus({preventScroll:true});try{if(selection.every(Number.isInteger))search.setSelectionRange(...selection)}catch{}}
 recordTiming630('render',performance.now()-started630);adaptive891.record(performance.now()-started630);syncAdaptive891();if(launchScan630&&state.profile&&state.page==='lookup'){launchScan630=false;const uid=state.user?.id;requestAnimationFrame(()=>{if(uid===state.user?.id&&state.page==='lookup'&&!nativeBlocked610())scanCamera();});}
}
function form(f){return Object.fromEntries(new FormData(f).entries())}
async function task(fn){if(state.busy)return;state.busy=true;try{await fn()}catch(e){warn(errorMsg(e))}finally{state.busy=false;syncQueue871()}}
let receiptSyncBusy=false;
function offlineReadinessMarkup(){return state.profile?'<details class="panel native-offline650" id="offlineReadiness" '+(state.offline||!navigator.onLine||state.page==='profile'?'':'hidden ')+'style="padding:10px 14px;margin-bottom:12px'+(state.offline||!navigator.onLine||state.page==='profile'?'':';display:none')+'"><summary style="cursor:pointer;font-weight:600">'+(state.offline?'Offline mode':'Offline readiness')+' · <span id="offlineReadySummary">Checking saved data</span></summary><div id="offlineReadyDetails" aria-live="polite"></div><button type="button" class="btn outline small" id="prepareOffline" '+(state.offline?'disabled':'')+'>Prepare offline</button></details>':''}
let refreshOfflineReadiness=async()=>{},offlinePrepareTimer=null,offlineEngineState={barcode:false,ocr:false};
function scheduleOfflinePreparation(){if(offlinePrepareTimer||state.offline||!navigator.onLine||navigator.connection?.saveData||!navigator.serviceWorker?.controller)return;offlinePrepareTimer=setTimeout(async()=>{offlinePrepareTimer=null;if(state.offline||!state.profile||!navigator.onLine||state.busy||state.page==='gcash'||document.visibilityState!=='visible'||document.querySelector('dialog[open],.modalcover')||document.activeElement?.matches('input,textarea,select'))return;if(!foregroundQuiet598()){scheduleOfflinePreparation();return;}await runOfflinePreparation(false)},18000);}
async function runOfflinePreparation(manual){if(state.offline||!navigator.onLine)return;const uid=state.user?.id;if(manual)try{await navigator.storage?.persist?.()}catch{}precacheProductImages(state.products,state.productPhotos,db,{force:manual});offlineEngineState=await prepareLocalEngines(warmOfflineBarcodeReader,warmReceiptReader,{manual});if(uid===state.user?.id){if(manual)warn((offlineEngineState.barcode?'Barcode reader checked. ':'Barcode reader not ready. ')+(offlineEngineState.ocr?'Receipt recognition checked. ':'Receipt OCR not ready. ')+'Offline operation still depends on retained browser resources.',offlineEngineState.barcode&&offlineEngineState.ocr);void refreshOfflineReadiness()}}
async function syncOfflineEstimates(){if(!state.profile||state.offline||!navigator.onLine)return;const uid=state.user?.id;if(!uid)return;try{const posted=await syncEstimateDrafts(db,uid,()=>state.user?.id===uid&&Boolean(state.profile)&&!state.offline&&navigator.onLine);if(posted&&state.user?.id===uid)warn(posted+' saved estimate(s) sent for Owner approval.',true);}catch(e){console.warn('Pending estimates retained',e?.message)}finally{void refreshOfflineReadiness()}}
function reviewHeldEstimate(row){
 const uid=state.user?.id,epoch=authRefreshVersion;
 if(!uid||row?.user!==uid||!estimateNeedsPackReview(row.record))return;
 const detail=html(row.record.product_name)+' · '+html(row.record.pack_size||'Package size not recorded');
 const markup='<form class="stack" data-held-estimate-review><p><strong>'+detail+'</strong><br>Estimated price: '+peso(row.record.estimated_price)+'</p>'
  +'<p class="muted">Held barcode: '+html(row.record.barcode)+'. Use the barcode from the individual package, or leave it blank for Owner review.</p>'
  +'<label>Individual barcode <input name="corrected_barcode" inputmode="numeric" maxlength="14" autocomplete="off"></label>'
  +'<p role="alert" hidden></p><button class="btn" type="submit">Save draft correction</button></form>';
 luxeDialog980('Review saved estimate',markup,(dialog,follow,current)=>{
  const formEl=dialog.querySelector('form'),button=formEl.querySelector('button'),message=formEl.querySelector('[role=alert]');
  const allowed=()=>dialog.open&&current()&&state.user?.id===uid&&authRefreshVersion===epoch;
  formEl.onsubmit=async event=>{
   event.preventDefault();
   if(button.disabled||!allowed())return;
   const barcode=formEl.elements.corrected_barcode.value.trim();
   if(!barcode&&!confirm('Save this estimate without a barcode for Owner review?'))return;
   button.disabled=true;message.hidden=true;
   try{
    await resolveEstimatePackHold(uid,row.id,barcode,allowed);
    if(!allowed())return;
    follow(()=>{warn('Draft saved on this device. It has not been sent yet.',true);void refreshOfflineReadiness();});
   }catch(error){if(allowed()){message.textContent=errorMsg(error);message.hidden=false;}}
   finally{if(button.isConnected)button.disabled=false;}
  };
 });
}
function bindOfflineReadiness(){
 const host=$('#offlineReadiness');if(!host)return;const uid=state.user?.id;
 const setVisibility=(pending,needsAttention=false)=>{const show=state.offline||!navigator.onLine||state.page==='profile'||pending>0||needsAttention;host.hidden=!show;host.style.display=show?'':'none';if(!show)host.open=false;};
 const update=async()=>{
  if(!host.isConnected||uid!==state.user?.id)return;
  try{
   const products=state.products.filter(p=>p.active!==false&&!p.merged_into);
   const urls=products.map(p=>p.image_url).filter(x=>typeof x==='string'&&x.startsWith('https://'));
   const cache=await caches.open('johairahs-product-images-v81');
   const saved=new Set((await cache.keys()).map(r=>r.url));
   const cutout=await caches.open(PRODUCT_CUTOUT_CACHE);const processed=[];for(const req of await cutout.keys()){try{const value=decodeURIComponent(new URL(req.url).pathname.split('/').pop());if(value.startsWith('https://'))processed.push(value);}catch{}}const audit=cacheAudit(products,{originals:[...saved],processed,backupUrl:ownerPhotoBackupUrl,revisionUrl:p=>revisedPhotoUrl(p.image_url,p)});const count=readinessCounts(products,saved),health=catalogHealth(products);const durable=await readCatalogSnapshot(uid).catch(()=>null);
   const drafts=owner()?await readReceipts(uid):[];const estimates=await listEstimateDrafts(uid);const counts=owner()?await listStockCounts(uid):[];
   const storage=await navigator.storage?.persisted?.().catch(()=>false);const quota=await navigator.storage?.estimate?.().catch(()=>null);
   if(!host.isConnected||uid!==state.user?.id)return;
   const gcashDrafts=await listGCashDrafts(uid).catch(()=>[]);if(!host.isConnected||uid!==state.user?.id)return;const pending=offlineSales().length+drafts.length+estimates.length+counts.length+gcashDrafts.length;
   const estimateHolds=countEstimatePackHolds(estimates),heldEstimates=estimates.filter(row=>estimateNeedsPackReview(row.record));
   setVisibility(pending,estimateHolds>0);
   $('#offlineReadySummary').textContent=audit.cached+'/'+audit.total+' images · '+(pending-estimateHolds)+' queued'+(estimateHolds?' · '+estimateHolds+' held':'');
   $('#offlineReadyDetails').innerHTML='<div class="jhb-health-grid"><div><b>'+audit.cached+'/'+audit.total+'</b><small>Cached image responses</small></div><div><b>'+audit.missing+'</b><small>No image URL</small></div><div><b>'+audit.backed+'</b><small>Stored photo copies</small></div></div><p class="muted">Catalog: '+count.products+' · Approved prices: '+count.prices+' · Verified barcodes: '+count.barcodes+' · Queued cash sales: '+offlineSales().length+' · Pending supplier drafts: '+drafts.length+' · GCash drafts: '+gcashDrafts.length+' · Pending estimates: '+(estimates.length-estimateHolds)+' · Pending stock counts: '+counts.length+'</p><p class="muted">Persistent catalog: '+(durable?'saved':'not confirmed')+' · Barcode engine: '+(offlineEngineState.barcode?'checked this session':'not checked')+' · Receipt OCR: '+(offlineEngineState.ocr?'checked this session':'not checked')+'</p>'+(estimateHolds?'<p class="notice">'+estimateHolds+' estimate(s) held for barcode review. Still saved on this device; not sent.</p>'+heldEstimates.map((r,i)=>'<div class="cartline"><span>'+html(r.record.product_name)+' · '+html(r.record.pack_size||'Package size not recorded')+'</span><button type="button" class="btn outline small" data-estimate-hold-review="'+i+'">Review saved estimate</button></div>').join(''):'')+(owner()?'<p class="muted">Catalog audit: '+health.missingPhoto+' missing image URL · '+health.missingBrand+' missing brand · '+health.missingPack+' missing size · '+health.missingBarcode+' missing/invalid barcode · '+health.duplicateGroups+' repeated GTIN group(s). Review before merging.</p>':'')+'<p class="muted">Browser storage: '+(storage?'persistent granted':'may be cleared')+' · '+(quota?.quota?Math.round((quota.usage||0)/quota.quota*100)+'% of browser quota used':'storage quota unknown')+' · Saved data may be outdated. GCash verification requires internet.</p>';
   host.querySelectorAll('[data-estimate-hold-review]').forEach(button=>button.onclick=()=>{if(host.isConnected&&uid===state.user?.id)reviewHeldEstimate(heldEstimates[Number(button.dataset.estimateHoldReview)]);});
  }catch{if(host.isConnected){setVisibility(0,true);$('#offlineReadySummary').textContent='Local storage unavailable';}}
 };
 refreshOfflineReadiness=update;void update();host.addEventListener('toggle',()=>{if(host.open)void update()});
 $('#prepareOffline')?.addEventListener('click',async e=>{const button=e.currentTarget;button.disabled=true;try{await runOfflinePreparation(true);await update();}finally{if(button.isConnected)button.disabled=state.offline}});
}
function offlineReportPage(){
 const r=state.offlineReport;const jobs=offlineSales();const pending=jobs.reduce((sum,j)=>sum+Number(j.amount||0),0);
 return '<section class="panel"><h2>Last synchronized sales summary</h2><p class="notice">Read-only cached totals. Pending cash sales are shown separately, not counted as posted revenue or profit.</p>'+(r?'<p>Posted transactions: '+html(r.transactions)+'</p><p>Net revenue: '+peso(r.revenue)+'</p><p>Gross profit: '+(r.grossComplete===true?peso(r.gross):'Cost evidence not verified')+'</p>':'<p>Reconnect to download the sales summary.</p>')+'<p>Pending cash sales: '+jobs.length+' · '+peso(pending)+'</p></section>';
}
function bakeryPlannerMarkup(){return '<section class="panel" data-smart-category="tools"><div class="sectiontop"><h3>Bakery batch costing</h3><span class="tag">Planning only</span></div><p class="smart-note">Enter all ingredient, labor, energy and packaging costs. No actual inventory is changed.</p><form id="bakeryPlanner" class="formgrid"><label>Ingredient cost (₱)<input name="ingredients" type="number" min="0" step=".01" required></label><label>Other batch cost (₱)<input name="other" type="number" min="0" step=".01" value="0" required></label><label>Sellable pieces<input name="pieces" type="number" min="1" step="1" required></label><label>Expected waste pieces<input name="waste" type="number" min="0" step="1" value="0" required></label><label>Selling price / piece (₱)<input name="price" type="number" min="0" step=".01" required></label><button type="submit" class="btn small">Calculate batch</button></form><div id="bakeryPlanResult" aria-live="polite"></div></section>'}
function bindBakeryPlanner(){const formEl=$('#bakeryPlanner');if(!formEl||!owner())return;formEl.onsubmit=e=>{e.preventDefault();try{const p=batchPlan(form(formEl));$('#bakeryPlanResult').innerHTML='<p>Expected sold: '+p.sold+' pieces · Cost per expected sale: '+peso(p.unitCost)+' · Revenue: '+peso(p.revenue)+' · Estimated profit: '+peso(p.profit)+'</p>';}catch(err){$('#bakeryPlanResult').textContent=err.message;}}}
let stockCountSyncBusy=false;
function stockAdjustmentValues(rawDelta,rawReason){
 const value=String(rawDelta??'').trim(),reason=String(rawReason??'').trim();
 if(!/^[+-]?[0-9]{1,10}$/.test(value))throw Error('Enter a non-zero whole number, such as +5 or -2.');
 const delta=Number(value);
 if(!delta||delta < -2147483648||delta > 2147483647)throw Error('Enter a non-zero whole number within the stock limit.');
 if(!reason||reason.length>500)throw Error('Add a reason of 1 to 500 characters.');
 return {delta,reason};
}
function openStockAdjustment(productId){
 const product=productBy(productId),uid=state.user?.id;
 if(!product||!uid||!owner()||state.offline||state.busy)return;
 const stock=state.stock.find(row=>row.product_id===product.id);
 const before=stock?.on_hand;
 const quantity=before==null?'Not loaded':String(before);
 const content='<form class="formgrid" data-adjust-inventory><p><strong>'+html(product.name)+'</strong><br>Last loaded stock: '+html(quantity)+'</p>'
  +'<label>Units to add or remove<input name="adjustment" required maxlength="11" autocomplete="off" placeholder="+5 or -2"></label>'
  +'<label>Reason<input name="reason" required maxlength="500" autocomplete="off"></label>'
  +'<p role="alert" hidden></p><div class="actions"><button type="button" class="btn outline" data-cancel-adjustment>Cancel</button> <button type="submit" class="btn">Adjust stock</button></div></form>';
 luxeDialog980('Adjust inventory',content,(dialog,unused,current)=>{
  const f=dialog.querySelector('form'),submit=f.querySelector('[type=submit]'),issue=f.querySelector('[role=alert]');
  const cancel=f.querySelector('[data-cancel-adjustment]');
  const close=dialog.querySelector('.luxe-close980');
  let saving=false,operationAttempted=false;
  const report=text=>{issue.hidden=false;issue.textContent=text};
  const cancelSave=e=>{if(saving)e?.preventDefault();else dialog.close()};
  cancel.onclick=cancelSave;
  close.onclick=cancelSave;
  dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()});
  dialog.addEventListener('click',e=>{if(saving&&e.target===dialog)e.stopImmediatePropagation()},true);
  f.onsubmit=event=>{
   event.preventDefault();
   if(saving||operationAttempted||!current()||!owner()||state.offline||state.user?.id!==uid)return;
   let values;
   try{values=stockAdjustmentValues(f.elements.adjustment.value,f.elements.reason.value)}
   catch(error){report(error.message);return}
   saving=true;operationAttempted=true;submit.disabled=cancel.disabled=close.disabled=true;issue.hidden=true;
   void task(async()=>{
    try{
     const {error}=await db.rpc('adjust_stock',{p_product_id:product.id,p_delta:values.delta,p_reason:values.reason});
     if(error)throw error;
    }catch(error){
     report(errorMsg(error)+' Refresh inventory and check the result before trying again.');
     return;
    }
    dialog.close();warn('Inventory adjusted',true);await load();
   }).finally(()=>{saving=false;cancel.disabled=close.disabled=false;});
  };
 });
}
function stockCountPanel(){return owner()?'<section class="panel" style="margin-top:12px"><div class="sectiontop"><h2>Physical stock count</h2><span class="tag">Owner review</span></div><p class="notice">Count the physical units. A saved count does not overwrite stock until the server checks the original quantity. If another device changed the stock, recount and review the conflict.</p><form id="stockCountForm" class="formgrid"><label>Product<select name="product" required><option value="">Choose product</option>'+options(state.products.filter(p=>p.active!==false&&state.stock.some(s=>s.product_id===p.id)))+'</select></label><label>Counted quantity<input name="quantity" type="number" min="0" max="1000000" step="1" required></label><label>Reason<input name="reason" minlength="3" maxlength="500" required placeholder="Physical count, spoilage, damaged stock"></label><button class="btn" type="submit">Save stock count</button></form><div id="stockCountQueue" aria-live="polite"></div></section>':''}
async function updateStockCountPanel(){
 const host=$('#stockCountQueue'),uid=state.user?.id;if(!host||!uid||!owner())return;
 try{const rows=await listStockCounts(uid);if(!host.isConnected||uid!==state.user?.id)return;host.innerHTML='<p><b>'+rows.length+' pending count(s)</b></p>'+rows.map(r=>'<div class="cartline"><div><b>'+html(productBy(r.product)?.name||r.product)+'</b><small>Expected '+html(r.expected)+' · Counted '+html(r.counted)+' · '+html(r.error||'Waiting for synchronization')+'</small></div><button type="button" class="btn outline small" data-discard-count="'+html(r.id)+'">Discard draft</button></div>').join('')+(rows.length&&!state.offline?'<button type="button" class="btn outline small" id="retryStockCounts">Retry safe synchronization</button>':'');host.querySelector('#retryStockCounts')?.addEventListener('click',()=>void syncOwnerStockCounts());host.querySelectorAll('[data-discard-count]').forEach(b=>b.onclick=async()=>{if(stockCountSyncBusy||state.user?.id!==uid)return;if(!confirm('Discard this local count? If an earlier sync already posted, stock is not reversed. Check the current inventory before recounting.'))return;try{await removeStockCount(uid,b.dataset.discardCount);void updateStockCountPanel();void refreshOfflineReadiness()}catch(e){warn(errorMsg(e))}});}
 catch{if(host.isConnected)host.textContent='Local stock count storage is unavailable.'}
}
function bindStockCountPanel(){const formEl=$('#stockCountForm');if(!formEl||!owner())return;formEl.onsubmit=e=>{e.preventDefault();void task(async()=>{const values=form(formEl),uid=state.user?.id,p=productBy(values.product);if(!uid||!p||!owner()||!state.stock.some(s=>s.product_id===p.id))throw Error('Choose a product with a synchronized stock balance.');const expected=state.offline?stockOf(p.id):offlineStock(state.stock,offlineSales(),p.id);await saveStockCount(uid,{product:p.id,expected,counted:Number(values.quantity),reason:values.reason});formEl.reset();warn('Stock count saved. Server confirmation is required.',true);void updateStockCountPanel();void refreshOfflineReadiness();if(!state.offline)void syncOwnerStockCounts()});};void updateStockCountPanel();}
async function syncOwnerStockCounts(){if(stockCountSyncBusy||!owner()||state.offline||!navigator.onLine||offlineSales().length)return;const uid=state.user?.id;if(!uid)return;stockCountSyncBusy=true;try{const posted=await syncStockCounts(db,uid,()=>state.user?.id===uid&&owner()&&!state.offline&&navigator.onLine&&!offlineSales().length);if(posted&&state.user?.id===uid){warn(posted+' stock count(s) confirmed.',true);void load()}}catch(e){console.warn('Stock counts retained',e?.message)}finally{stockCountSyncBusy=false;void updateStockCountPanel();void refreshOfflineReadiness()}}
function offlineOwnerView(){
 const stamp=html(state.cacheAsOf?new Date(state.cacheAsOf).toLocaleString('en-PH'):'Unknown');
 const rows=state.products.filter(p=>p.active!==false).map(p=>'<tr><td>'+html(p.name)+'</td><td>'+html(p.barcode||p.sku||'—')+'</td><td>'+peso(p.selling_price)+'</td><td>'+html(state.stock.some(x=>x.product_id===p.id)?stockOf(p.id):'—')+'</td><td>'+ (state.costs.some(x=>x.product_id===p.id)?peso(costOf(p.id)):'—')+'</td></tr>').join('');
 if(state.page==='suppliers')return '<section class="panel"><h2>Saved suppliers</h2><p class="notice">Read-only · Last synced '+stamp+'</p>'+state.suppliers.map(x=>'<p>'+html(x.name)+'</p>').join('')+'</section>';
 return '<section class="panel"><h2>Saved catalog & inventory</h2><p class="notice">Read-only · Last synced '+stamp+' · Quantities subtract locally queued cash sales. Other devices may have changed stock or prices.</p><div class="table-wrap"><table><thead><tr><th>Product</th><th>Barcode / SKU</th><th>Selling price</th><th>Estimated stock</th><th>Average cost</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>';
}
function offlineReceiptsPage(){return '<section class="panel"><h2>New offline receipt</h2><p class="notice">Save a draft and photo on this device for upload when online. Use a trusted device; browser storage may be cleared. No inventory changes until owner review and posting.</p><form id="addReceipt"><div class="formgrid"><div class="field"><label>Supplier</label><select name="supplier_id" required><option value="">Select supplier</option>'+options(state.suppliers)+'</select></div><div class="field"><label>Receipt date</label><input type="date" name="purchased_on" value="'+new Date().toLocaleDateString('en-CA')+'" required></div><div class="field"><label>Invoice no.</label><input name="invoice_no"></div><div class="field"><label>Receipt photo or PDF</label><input type="file" name="receipt" accept="image/*,.heic,.heif,.pdf,application/pdf"><button type="button" class="btn outline" id="supplierCamera">Take photo</button><input type="file" name="cameraReceipt" accept="image/*" capture="environment" hidden><small id="receiptFileNotice"></small></div></div><button class="btn" '+(state.suppliers.length?'':'disabled')+'>Save offline draft</button></form><div id="offlineReceiptQueue" aria-live="polite"></div></section>'}
async function updateReceiptQueue(){
 const host=$('#offlineReceiptQueue'),uid=state.user?.id;if(!host||!uid||!owner())return;
 try{const rows=await readReceipts(uid);if(!host.isConnected||state.user?.id!==uid)return;host.innerHTML='<p><b>'+rows.length+' receipt(s) pending upload</b></p>'+rows.map(r=>'<p>'+html(r.values.invoice_no||'Receipt')+' · '+html(r.values.purchased_on)+' · '+html(r.error?'Needs review: '+r.error:'Pending')+(r.ocr?' · Text read locally':'')+'</p>').join('')+(rows.length&&!state.offline?'<button type="button" class="btn outline small" id="retryReceiptQueue">Retry pending uploads</button>':'');host.querySelector('#retryReceiptQueue')?.addEventListener('click',()=>void syncQueuedReceipts(true));}catch{host.textContent='Local storage unavailable. Keep original receipts.';}
}
async function syncQueuedReceipts(force=false){
 if(receiptSyncBusy||state.offline||!navigator.onLine||!owner()||!state.user?.id)return;
 const uid=state.user.id;receiptSyncBusy=true;let done=0;
 try{await withAccountLock('receipts:'+uid,async()=>{for(const row of await readReceipts(uid)){if(state.offline||!navigator.onLine||state.user?.id!==uid||!owner())break;
  if(!allowSyncAttempt('receipts:'+uid,row.id,force))continue;
  try{await uploadSupplierDraft(row.values,row.file,{id:row.id,file:row.file,path:null,ocr:row.ocr||'',user:uid});await deleteReceipt(uid,row.id);clearSyncRetry('receipts:'+uid,row.id);done++}catch(error){recordSyncFailure('receipts:'+uid,row.id,error);await markReceiptError(uid,row.id,String(error?.message||error).slice(0,150));if(!navigator.onLine||state.user?.id!==uid)break;}
 }});}catch(error){console.warn('Receipt queue unavailable',error?.message)}finally{receiptSyncBusy=false;}
 if(done&&state.user?.id===uid){warn(done+' offline receipt(s) uploaded as drafts.',true);void load();}
 void updateReceiptQueue();
}
const receiptAttempts=new WeakMap(),supplierReceiptEdits=new WeakMap();
async function createReceipt(el){
 const values=form(el),file=el.elements.cameraReceipt.files[0]||el.elements.receipt.files[0],edited=supplierReceiptEdits.get(el),ocrImage=edited?.original===file?edited.file:null;
 const duplicates=duplicateInvoices(values,state.purchases);if(duplicates.length&&!confirm('A receipt with this supplier and invoice number already exists. Check it before creating another draft. Continue?'))return;
 if(state.offline||!navigator.onLine){if(!owner())throw Error('Owner access required.');if(file)checkReceiptSize(file);const id=await supplierDraftId(state.user.id,values,file);await queueReceipt(state.user.id,{id,values:{supplier_id:values.supplier_id,purchased_on:values.purchased_on,invoice_no:values.invoice_no||''},file:file||null});nativeDrafts623.clear(nativeScope610(),'receipt');el.reset();warn('Receipt stored on this device. Pending upload and owner review.',true);void updateReceiptQueue();if(file)void recognizeOfflineSupplierReceipt(state.user.id,id,ocrImage||file);supplierReceiptEdits.delete(el);return;}
 let attempt=receiptAttempts.get(el);
 const id=file?await supplierDraftId(state.user.id,values,file):attempt&&!attempt.file?attempt.id:crypto.randomUUID();
 if(attempt?.id!==id){
  attempt={id,file,path:null,ocr:'',user:state.user.id};
  receiptAttempts.set(el,attempt);
 }
 attempt.ocrImage=ocrImage;return uploadSupplierDraft(values,file,attempt);
}
async function recognizeOfflineSupplierReceipt(uid,id,file){let canvas,reader;try{const isPdf=String.fromCharCode(...new Uint8Array(await file.slice(0,5).arrayBuffer()))==='%PDF-';reader=receiptReader();let ocr='';if(isPdf){const result=await readPdfReceipt(file,{current:()=>state.user?.id===uid&&owner(),ocr:canvas=>enhancedReceiptText(reader,canvas)});ocr=result.text;}else{canvas=await receiptImage(file);ocr=await enhancedReceiptText(reader,canvas);}if(state.user?.id!==uid||!owner())return;if(ocr.trim())await saveReceiptOcr(uid,id,ocr);if(state.user?.id===uid){void updateReceiptQueue();if(ocr.trim())warn('Receipt text read locally. Review the original before posting.',true)}}catch{/* The original attachment stays in the queue even if offline OCR is unavailable. */}finally{reader?.stop();if(canvas)canvas.width=canvas.height=1}}
async function uploadSupplierDraft(values,file,attempt){
 const id=attempt.id,uid=attempt.user||state.user?.id;
 const ensureAccount=()=>{if(!uid||state.user?.id!==uid||!owner()||state.offline||!navigator.onLine)throw Error('Reconnect with the same owner account to resume.');};ensureAccount();
 const prior=await db.from('purchases').select('id').eq('id',id).maybeSingle();
 if(prior.error)throw prior.error;
 if(prior.data){state.selectedPurchase=id;warn('This receipt already has a draft or posted record.',true);if(!receiptSyncBusy)await load();return}
 if(file&&!attempt.uploaded){
  checkReceiptSize(file);
  let attachment=file,extension='pdf',canvas;
  if(String.fromCharCode(...new Uint8Array(await file.slice(0,5).arrayBuffer()))==='%PDF-'){
   if(file.size>10485760)throw Error('Choose a PDF under 10 MB.');
   attachment=file.slice(0,file.size,'application/pdf');
  }else{
   canvas=await receiptImage(file);
   const originalTypes={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
   if(file.size<=10485760&&originalTypes[file.type])extension=originalTypes[file.type];
   else{
    extension='jpg';
    attachment=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.88));
    if(!attachment||attachment.size>10485760)throw Error('Use a smaller image or a screenshot.');
   }
  }
  ensureAccount();attempt.path=uid+'/'+attempt.id+'.'+extension;
  const uploaded=await db.storage.from('supplier-receipts').upload(attempt.path,attachment,{upsert:false});
  if(uploaded.error&&!['409','Duplicate','ResourceAlreadyExists'].includes(String(uploaded.error.statusCode||uploaded.error.error)))throw uploaded.error;
  attempt.uploaded=true;
  if(canvas&&attempt.ocr){canvas.width=canvas.height=1;}
  else if(canvas){
   const reader=receiptReader();let adjusted=null;
   try{warn('Reading receipt…');if(attempt.ocrImage&&attempt.ocrImage!==file){adjusted=await receiptImage(attempt.ocrImage);attempt.ocr=await enhancedReceiptText(reader,adjusted);}if(!attempt.ocr?.trim())attempt.ocr=await enhancedReceiptText(reader,canvas)}
   catch{warn('Image uploaded. Enter unreadable items manually.')}
   finally{reader.stop();canvas.width=canvas.height=1;if(adjusted)adjusted.width=adjusted.height=1}
  }else if(extension==='pdf'&&!attempt.ocr?.trim()){
   const reader=receiptReader();try{warn('Reading supplier PDF locally…');const result=await readPdfReceipt(file,{current:()=>state.user?.id===uid&&owner(),ocr:page=>enhancedReceiptText(reader,page)});attempt.ocr=result.text||'[PDF incomplete: local recognition unavailable. Review the original PDF.]';}finally{reader.stop()}
  }
 }
 ensureAccount();const {data,error}=await db.from('purchases').insert({id:attempt.id,supplier_id:values.supplier_id,invoice_no:values.invoice_no.trim()||null,purchased_on:values.purchased_on,receipt_path:attempt.path,ocr_text:attempt.ocr,status:'draft',created_by:uid}).select().single();
 if(error)throw error;
 state.selectedPurchase=data.id;nativeDrafts623.clear(nativeScope610(),'receipt');warn('Receipt saved as draft. Verify each item before posting.',true);if(!receiptSyncBusy){await load();focusReceiptReview()}
}

async function searchExternal(q=state.search,refresh=false){
 q=String(q||'').trim().slice(0,90);
 if(state.offline||!navigator.onLine){
  const saved=cachedPublicResults(q);
  state.externalResults=saved.products.slice(0,36);
  state.externalQuery=q;externalStatus='offline_saved';state.externalLoading=false;
  state.externalError='Offline · showing saved public references and prices (may be outdated).';
  updateOnlinePanel();return;
 }
 if(q.length<3&&!/^\d{8,14}$/.test(q))return;
 onlineController?.abort();onlineController=new AbortController();
 const controller=onlineController;
 const saved=cachedPublicResults(q);
 state.externalLoading=true;state.externalError='';state.externalQuery=q;
 state.externalResults=saved.products.slice(0,36);externalStatus=saved.products.length?'offline_saved':'';
 updateOnlinePanel();
 try{
  const data=await searchPublicProducts(q,{signal:controller.signal,refresh});
  if(controller.signal.aborted||state.externalQuery!==q||publicSearchTerm()!==q||!referenceSearchPage())return;
  state.externalResults=data.products.slice(0,36).map(product=>({...product}));
  improveCatalogFromPublicReferences(state.externalResults);
  externalStatus=data.source_status==='no_match_or_unavailable'?'no_match':data.source_status;
  // Exact structured-source barcode can identify an existing product missing a barcode.
  if(validGtin(q)){
   const matches=[...new Map(state.externalResults
    .filter(r=>validGtin(r.code)&&barcodeEquivalent(r.code,q))
    .map(approvedProductForPublicReference).filter(Boolean).map(p=>[p.id,p])).values()];
   if(matches.length===1){
    state.lookup=matches[0];
    void linkApprovedBarcode(matches[0],q);
   }
  }
  if(data.source_status==='rate_limited')state.externalError='Public sources are temporarily rate-limited. Try again shortly.';
  if(data.source_status==='source_timeout')state.externalError='Public directories are responding slowly. Try again or use your approved catalog.';
  if(data.source_status==='source_unavailable')state.externalError='Public directories could not be reached. Try again in a moment.';
  if(fallbackQuery===q&&!searchProducts().length&&!state.externalResults.length){fallbackQuery='';}
  // Free search does not invoke the paid Gemini provider. Keep UI source metadata current.
  state.publicSources=data.sources||[];state.referenceIndex=null;state.staffEstimate=null;state.discoverySaveNotice='';
   // Searching or viewing a public reference is read-only. Only an explicit
   // Add estimate → Submit for Owner approval action saves Staff proposals.
   state.discoverySaveNotice='';
   if(['no_match','no_match_or_unavailable'].includes(data.source_status)&&!state.externalResults.length&&!searchProducts().length&&state.page==='lookup'&&!validGtin(q))void freeCloudLookupHint(q,controller);
   if(state.page==='lookup'&&!validGtin(q)&&!searchProducts().length&&state.externalResults.length>=2)void rankGeminiReferences(q,controller);
   if(state.lookup){const detail=$('#pricePanel');if(detail)detail.innerHTML=priceDetailView();}
 }catch(e){if(!controller.signal.aborted&&state.externalQuery===q){
  state.externalError='Could not reach public product search. Try again or use your approved catalog.';
 }}
 finally{if(!controller.signal.aborted&&state.externalQuery===q){state.externalLoading=false;updateOnlinePanel();}}
}
const freeCloudHints=new Map();
async function rankGeminiReferences(q,controller){const phrase=publicLabel(q),uid=state.user?.id,epoch=authRefreshVersion,rows=state.externalResults,first=rows.slice(0,8),labels=first.map(p=>publicLabel([p.product_name,p.quantity].filter(Boolean).join(' ')));if(!phrase||labels.some(x=>!x)||new Set(labels).size!==labels.length)return;
 const current=()=>!controller.signal.aborted&&state.user?.id===uid&&authRefreshVersion===epoch&&state.page==='lookup'&&state.search.trim()===q&&state.externalResults===rows&&state.referenceIndex==null&&!state.lookup&&!state.staffEstimate;
 const value=await geminiTask(db,uid,{task:'rank',query:phrase,labels},current);if(!current()||!value?.result?.order)return;
 // AI cannot reorder a contradictory package ahead of an exact one. Restrict to public rows within the same local pack group.
 const wanted=canonicalPack(q);if(wanted&&first.some(p=>canonicalPack(p.quantity||p.product_name)!==wanted))return;
 const rank=rankPublicRows(first,value.result.order);if(rank!==first){state.externalResults=[...rank,...rows.slice(8)];updateOnlinePanel();}
}
async function freeCloudLookupHint(q,controller){
 const uid=state.user?.id,epoch=authRefreshVersion,host=$('#advancedProductAI');
 if(!host||!uid||state.offline||!navigator.onLine||navigator.connection?.saveData||(Date.now()-(freeCloudHints.get(q)||0)<120000))return;
 if(freeCloudHints.size>=60)freeCloudHints.delete(freeCloudHints.keys().next().value);
 freeCloudHints.set(q,Date.now());
 try{
  const session=(await db.auth.getSession()).data.session;
  if(!session?.access_token||state.user?.id!==uid||authRefreshVersion!==epoch||controller.signal.aborted)return;
  let alt=await localReasoningHint(q,controller.signal);
  if(controller.signal.aborted||state.user?.id!==uid||authRefreshVersion!==epoch)return;
  if(!alt){const data=await requestAI(db,uid,{query:q},()=>state.user?.id===uid&&authRefreshVersion===epoch&&!controller.signal.aborted&&state.page==='lookup'&&state.search.trim()===q);alt=String(data?.query||'');}
  if(!alt||state.user?.id!==uid||authRefreshVersion!==epoch||controller.signal.aborted||state.page!=='lookup'||state.search.trim()!==q||!host.isConnected)return;
  const button=document.createElement('button');button.type='button';button.className='btn outline small';button.textContent='Try '+alt;
  button.onclick=()=>{if(state.user?.id!==uid||state.search.trim()!==q)return;state.search=alt;state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;render();schedulePublicSearch(alt,true)};
  const section=document.createElement('div');section.className='ai-suggestions';section.append(button);host.after(section);
 }catch{}
}
function updateOnlinePanel(){
 if(state.page==='catalog'){
  const suggestions=$('#staffCatalogSuggestions');
  if(suggestions)suggestions.innerHTML=staffCatalogSuggestions();
  bindReferenceChoices();
  bindDelegatedLookup();
  return;
 }
 const area=$('#lookupMatches');
 if(!area||state.page!=='lookup')return;
 area.innerHTML=lookupResults();bindReferenceChoices();bindDelegatedLookup();
 const count=$('#combinedResults .results-heading .tag');
 if(count)count.textContent=state.externalLoading?'Searching…':state.externalResults.length+' public';
}
function schedulePublicSearch(q=state.search,immediate=false,refresh=false){
 clearTimeout(onlineTimer);onlineController?.abort();
 q=String(q||'').trim();
 if(!referenceSearchPage())return;
 if(state.page==='lookup'&&parseCatalogIntent(q)){state.externalResults=[];state.externalQuery='';state.externalError='';state.externalLoading=false;updateOnlinePanel();return;}
 if(state.offline||!navigator.onLine){
  const saved=cachedPublicResults(q);
  state.externalQuery=q;state.externalResults=saved.products.slice(0,36);
  state.externalLoading=false;externalStatus='offline_saved';
  state.externalError='Offline · saved product references and prices only.';
  updateOnlinePanel();return;
 }
 if(q.length<3||state.page==='catalog'&&staffCatalogHasMatch(q)&&!validGtin(q)){
  state.externalResults=[];state.externalQuery='';state.externalError='';state.externalLoading=false;state.discoverySaveNotice='';updateOnlinePanel();return;
 }
 if(state.externalQuery!==q){state.externalResults=[];state.externalError='';state.discoverySaveNotice='';}
 state.externalQuery=q;state.externalLoading=true;
 const saved=cachedPublicResults(q);
 if(saved.products.length){state.externalResults=saved.products.slice(0,36);externalStatus='offline_saved';}
 updateOnlinePanel();
 onlineTimer=setTimeout(()=>searchExternal(q,refresh),immediate?0:420);
}
function matchingUncodedCatalogProduct(ref){
 const code=String(ref?.code||''),size=canonicalPack(ref?.quantity||ref?.product_name);
 if(!validGtin(code)||!size)return null;
 const label=withoutPack(ref.product_name).replace(/[^a-z0-9]/g,'');
 if(label.length<6)return null;
 const brand=norm(String(ref.brands||'').split(',')[0]);
 const choices=state.products.filter(p=>p.active!==false&&!p.barcode&&
  canonicalPack(p.pack_size||p.name)===size&&
  withoutPack(p.name).replace(/[^a-z0-9]/g,'')===label&&
  (!p.brand||!brand||norm(p.brand)===brand));
 return choices.length===1?choices[0]:null;
}
const catalogEnrichmentAttempts=new Map();
async function enrichApprovedProduct(product,barcodeHint=''){
 if(!product||product.active===false||!db?.functions?.invoke||state.offline||!navigator.onLine)return false;
 // When an approved short name has a longer verified alias, do not let
 // automated metadata cleanup replace the Owner's chosen display name.
 if(validGtin(product.barcode)&&(product.aliases||[]).some(alias=>
  String(alias||'').length>String(product.name||'').length+8))return false;
 const hint=validGtin(barcodeHint)?String(barcodeHint):'';
 const uid=state.user?.id,epoch=authRefreshVersion;
 const key=product.id+':'+hint,now=Date.now();
 if(now-(catalogEnrichmentAttempts.get(key)||0)<6*60*1000)return false;
 catalogEnrichmentAttempts.set(key,now);
 try{
  const {data,error}=await db.functions.invoke('catalog-enrich',{body:{product_id:product.id,barcode_hint:hint}});
  if(error||!data?.updated||!data.product||uid!==state.user?.id||epoch!==authRefreshVersion||state.offline)return false;
  const latest=state.products.find(p=>p.id===product.id);
  if(!latest||latest.active===false)return false;
  // Only server-verified metadata is accepted. The Owner price stays unchanged.
  const merged={...latest,...data.product,selling_price:latest.selling_price,image_url:latest.image_url_locked?latest.image_url:data.product.image_url??latest.image_url,image_url_locked:latest.image_url_locked};
  state.products=state.products.map(p=>p.id===product.id?merged:p);
  if(state.lookup?.id===product.id)state.lookup=merged;
  persistApprovedCache();
  const changed=(data.fields||[]).filter(x=>['name','brand','barcode','pack_size','description','category','image_url'].includes(x));
  if(changed.length){
   savedBarcodeScans.clearApproved();
   deferCatalogRender();
   state.smartCatalogMessage='Details updated · price protected';
   const status=document.querySelector('#smartCatalogStatus');
   if(status)status.textContent=state.smartCatalogMessage;
   if(!catalogAuditRunning)warn('Product details improved · Owner-approved price unchanged',true);
  }
  return true;
 }catch{return false}
}
let catalogAuditTimer=null,catalogAuditRunning=false;
const catalogAuditCooldown=new Map();
let mediaWarmTimer=null,mediaWarmBusy=false;const offlineCutoutMisses=new Set();

const mediaWarmRecent=new Map();
function precacheProductImages(products,photos,db,{force=false}={}){
 const uid=state.user?.id,epoch=authRefreshVersion;
 const current=()=>Boolean(uid&&uid===state.user?.id&&epoch===authRefreshVersion&&state.profile&&!state.offline&&navigator.onLine&&document.visibilityState==='visible'&&(force||canWarmMedia({busy:state.busy,scanning:state.scanning,page:state.page,saveData:navigator.connection?.saveData,connection:navigator.connection?.effectiveType,modal:Boolean(document.querySelector('dialog[open],.modalcover'))})));
 if(current())return queueProductImageWarm(products,photos,db,{force,current});
}
function scheduleCatalogMediaWarm(){if(mediaWarmTimer||mediaWarmBusy||studioRepairRunning||!state.profile||!adaptiveProfile891().warm)return;const n=navigator;if(!resourceProfile({saveData:n.connection?.saveData,memory:n.deviceMemory??8,cores:n.hardwareConcurrency??8,connection:n.connection?.effectiveType}).warmMedia&&!(state.page==='products'&&!n.connection?.saveData&&n.onLine))return;if(!canWarmMedia({visible:document.visibilityState==='visible',busy:state.busy,scanning:state.scanning,saveData:navigator.connection?.saveData,connection:navigator.connection?.effectiveType,page:state.page,modal:Boolean(document.querySelector('dialog[open],.modalcover'))}))return;mediaWarmTimer=setTimeout(()=>{mediaWarmTimer=null;if(adaptiveProfile891().warm)void warmCatalogMedia()},adaptiveProfile891().delay);}
async function warmCatalogMedia(){
 if(mediaWarmBusy||studioRepairRunning||catalogCutoutRunning||!photoActivity())return;mediaWarmBusy=true;
 const uid=state.user?.id,epoch=authRefreshVersion,active=()=>state.user?.id===uid&&authRefreshVersion===epoch&&photoActivity();
 try{await hydratePhotoJournal();if(!active())return;const online=!state.offline&&navigator.onLine&&!navigator.connection?.saveData;
  const urls=photoSources(),now=Date.now();
  // Walk the entire approved catalog in bounded batches. No repeat network
  // quality audit for already inspected source revisions, even after reopening.
  for(const url of urls.filter(u=>requiresOriginalPhoto(basePhotoUrl(u))&&!isImmutableCatalogAsset(u)&&!photoJournal.has(u)))await savePhotoRecord(uid,url,{status:'owner-review',issue:'owner-review',reason:'Protected original; segmentation disabled',at:now},active);
  const review=url=>online&&qcNeedsReview(url);
  const jobs=urls.filter(url=>!catalogSourceLocked(url)&&!requiresOriginalPhoto(basePhotoUrl(url))&&!cutoutPending.has(url)&&!catalogQueuedUrls.has(url)&&(online?review(url)||qcVerifiedRecord(photoJournal.get(url))&&!qcReadyPreview(url)&&!offlineCutoutMisses.has(url):!offlineCutoutMisses.has(url))).sort((a,b)=>Number(catalogRepairPriority(b))-Number(catalogRepairPriority(a))||Number(review(b))-Number(review(a))||Number(sensitivePhotoName(catalogPhotoName(b)))-Number(sensitivePhotoName(catalogPhotoName(a)))).slice(0,8);
  for(const url of jobs){if(!active())break;if(catalogCutoutRunning>=1)break;catalogCutoutRunning++;
   try{if(online&&(review(url)||qcVerifiedRecord(photoJournal.get(url))&&!qcReadyPreview(url)))await tryRemoteProductCutout({image_url:url},null,{revalidate:review(url)});else{const saved=await findPersistedCatalogCutout(url);if(saved&&active())rememberCatalogPreview(url,saved);else if(saved){catalogPreviewKinds.delete(saved);if(saved.startsWith('blob:'))URL.revokeObjectURL(saved)}else offlineCutoutMisses.add(url)}}finally{catalogCutoutRunning--}
   await new Promise(ok=>setTimeout(ok,180));
  }
  if(active())observeVerifiedRepairDisplays();
 }finally{mediaWarmBusy=false;pumpCatalogCutouts()}
}
setInterval(()=>{if(state.profile){pumpCatalogCutouts();scheduleCatalogMediaWarm();if(!state.busy&&!state.scanning&&!document.querySelector('dialog[open],.modalcover')){const inUse=[...document.images].flatMap(img=>[img.currentSrc,img.src]);if(photoLocalRoute)trimVisualCache(state.cutoutCache,inUse,96);}}},12000);
function scheduleSmartCatalogAudit(){
 if(catalogAuditTimer||catalogAuditRunning||!state.profile||state.offline||!navigator.onLine)return;
 if(navigator.connection?.saveData)return;
 catalogAuditTimer=setTimeout(()=>{
  catalogAuditTimer=null;void runSmartCatalogAudit();
 },12000);
}
async function auditRetailPhotoForApprovedProduct(product){
 if(!owner()||state.offline||!navigator.onLine||!product?.id||product.image_url_locked||(!product.pack_size&&!validGtin(product.barcode))||
  state.productPhotos.some(x=>x.product_id===product.id))return false;
 const latest=state.products.find(p=>p.id===product.id);
 if(!latest||latest.active===false||latest.image_url_locked||!photoNeedsRetailer(latest))return false;
 try{
  const result=await resolveProductPhoto({
   name:latest.name,product_name:latest.name,
   brand:latest.brand||'',pack_size:latest.pack_size,barcode:latest.barcode
  });
  if(result?.image_url&&['barcode','name_and_pack_size'].includes(result.match_basis)){
   const ref={...result,source:result.image_source,
    image_source:result.image_source,image_source_url:result.image_source_url};
   if(await improveApprovedRetailPhoto(latest,ref))return true;
  }
 }catch{/* Provider failures must never block catalog work. */}
 return false;
}
async function runSmartCatalogAudit(){
 if(catalogAuditRunning||!foregroundQuiet598()||!state.profile||state.offline||!navigator.onLine||state.busy||state.scanning||document.hidden||['gcash','receipts','checkout'].includes(state.page)||document.querySelector('dialog[open],.modalcover')||document.activeElement?.matches('input,textarea,select'))return;
 catalogAuditRunning=true;
 const auditUser=state.user?.id,auditEpoch=authRefreshVersion;
 if(owner()){try{const {data,error}=await db.rpc('merge_catalog_complements_v150',{});if(!error&&Number(data?.merged)>0){const result=await db.from('products').select('*');if(!result.error&&Array.isArray(result.data)&&state.user?.id===auditUser&&authRefreshVersion===auditEpoch&&owner()){state.products=result.data;persistApprovedCache();deferCatalogRender();}}}catch{}}
 if(state.user?.id!==auditUser||authRefreshVersion!==auditEpoch){catalogAuditRunning=false;return;}
 const userId=state.user?.id||'team',storageKey='jhb-smart-catalog-audit-v70:'+userId;
 let stored={};
 try{stored=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{}
 const now=Date.now();
 const metadataDeficits=product=>[
   !String(product?.brand||'').trim(),
   !String(product?.pack_size||'').trim(),
   !String(product?.description||'').trim(),
   !String(product?.metadata_source||'').trim(),
   !product?.category_manual&&['General','Other'].includes(product?.category)
 ].filter(Boolean).length;
 const candidates=state.products.filter(p=>p.active!==false&&!p.merged_into&&(needsCatalogAudit(p)||(owner()&&photoNeedsRetailer(p)&&!state.productPhotos.some(x=>x.product_id===p.id)))&&
  now-Number(stored[p.id]||catalogAuditCooldown.get(p.id)||0)>=15*60*1000)
  // Product Catalog first: finish identity, brand, size, description and
  // category before spending the next background cycle on standalone photos.
  .sort((a,b)=>Number(photoNeedsRetailer(b))-Number(photoNeedsRetailer(a))||metadataDeficits(b)-metadataDeficits(a)||
    Number(Boolean(b.barcode))-Number(Boolean(a.barcode))||
    Number(photoNeedsRetailer(b))-Number(photoNeedsRetailer(a))||
    String(a.id).localeCompare(String(b.id)));
 const picked=candidates.slice(0,15);
 if(picked.length){
  state.smartCatalogMessage='Checking catalog…';
  const status=document.querySelector('#smartCatalogStatus');
  if(status)status.textContent=state.smartCatalogMessage;
 }
 let improved=0,photoImproved=0,checked=0;
 try{
  for(const p of picked){
   if(!state.profile||state.user?.id!==userId||state.offline||!navigator.onLine)break;
   if(document.visibilityState!=='visible'||document.querySelector('.modalcover,dialog[open]'))break;
   catalogAuditCooldown.set(p.id,Date.now());stored[p.id]=Date.now();
   try{localStorage.setItem(storageKey,JSON.stringify(stored));}catch{}
   checked++;
   if(await enrichApprovedProduct(p))improved++;
   if(owner()&&photoNeedsRetailer(state.products.find(x=>x.id===p.id))){
    const done=await auditRetailPhotoForApprovedProduct(p);
    if(done)photoImproved++;
    else if(locallySavedPhoto(state.products.find(x=>x.id===p.id))){
      // A white-background legacy photo may be usable locally even if
      // the retailer-approved database URL cannot be changed.
      deferCatalogRender();
    }
   }
   await new Promise(resolve=>setTimeout(resolve,1300));
  }
 }finally{
  catalogAuditRunning=false;
  if(picked.length){
   const missing=state.products.filter(p=>p.active!==false&&!p.merged_into&&
     !state.productPhotos.some(x=>x.product_id===p.id)&&photoNeedsRetailer(p)).length;
   state.smartCatalogMessage=checked+' checked · '+improved+' details updated · '+
    photoImproved+' images improved · '+missing+' need better photos · Owner prices unchanged';
   const status=document.querySelector('#smartCatalogStatus');
   if(status)status.textContent=state.smartCatalogMessage;
  }
 }
}
window.JohairahCatalogEnrichment={enrichApprovedProduct,runSmartCatalogAudit};
setInterval(()=>{if(document.visibilityState==='visible'&&owner()&&!state.offline)scheduleSmartCatalogAudit()},60*1000);
function exactStoreMatches(code){return exactLookupCandidates(code,state.products)}
function cokeZeroScanHold1049(code,matches){
 return barcodeEquivalent(code,'5449000133328')&&matches.some(cokeZeroBarcodeConflict1047)
  ? 'Coke Zero package needs verification. Search by name and check the bottle size.'
  : '';
}
function lookupCode(code){
 clearTimeout(onlineTimer);onlineController?.abort();
 state.search=String(code||'').trim();
 // The Staff Catalog uses a separate input state; synchronize it with scans.
 if(state.page==='catalog')state.staffCatalogSearch=state.search;
 state.ocrText='';state.externalResults=[];state.externalError='';state.externalQuery='';state.externalLoading=false;
 state.referenceIndex=null;state.staffEstimate=null;state.activeProductPhoto=null;state.aiReference=null;externalStatus='';
 scanSavedMessage='';
 const expected=knownPackBarcode(state.search);if(expected&&!exactStoreMatches(state.search).some(p=>!barcodePackConflict(p)&&p.barcode)){state.lookup=null;render();return warn('This barcode identifies a '+expected.replace('x',' × ')+' multipack. Select an individual item by name, or ask the Owner to approve the exact pack price.');}
 const matches=exactStoreMatches(state.search);
 const hold=cokeZeroScanHold1049(state.search,matches);
 if(hold){state.lookup=null;state.scanFeedback=hold;render();warn(hold);return {hold};}
 const product=matches.length===1?matches[0]:null;
 state.lookup=product;
 if(product){
  if(state.page==='checkout')return cartAdd(product.id);
  if(validGtin(state.search)){const code=state.search,uid=state.user?.id;void linkApprovedBarcode(product,code).then(linked=>{if(!linked&&state.user?.id===uid)void enrichApprovedProduct(product,code)});}
  else void enrichApprovedProduct(product);
 }
 if(!matches.length)scanSavedMessage=savedBarcodeScans.remember(state.search);
 render();
 if(referenceSearchPage())schedulePublicSearch(state.search,true,true);
 if(matches.length>1)return warn('Several catalog products match this code. Choose the exact package.');
 if(product)return warn('Found '+product.name,true);
 if(!scanSavedMessage)warn('No catalog match. Check the barcode or try the product name.');
}
async function recognizeLabel(image){
 const [reading,quality]=await Promise.allSettled([readProductLabel(image),photoQuality(image)]);
 if(state.scanPhotoFile!==image)return '';
 const hint=quality.status==='fulfilled'?quality.value:null;
 const label=reading.status==='fulfilled'?reading.value:null;
 if(label?.barcode)return label.barcode;
 state.ocrText=label?.candidates.join(' · ')||'';
 if(!label?.name||label.confidence<50){
  let raw=await automaticReceiptOCR(image);
  if(state.scanPhotoFile!==image)return '';
  if(!raw||!parseProductLabel(raw,0).name){const crop=await croppedLabelPhoto(image);if(state.scanPhotoFile!==image)return '';if(crop)raw=await automaticReceiptOCR(crop)||raw;}
  if(state.scanPhotoFile!==image)return '';
  if(raw){
   const secondary=parseProductLabel(raw,0);
   const candidates=[...new Set([secondary.name,...secondary.candidates].filter(Boolean))];
   state.aiSuggestions=candidates.slice(0,3).map(name=>({label:[name,secondary.pack].filter(Boolean).join(' ').slice(0,90)}));if(secondary.name&&secondary.pack)state.search=[secondary.name,secondary.pack].join(' ').slice(0,90);
   state.ocrText=secondary.candidates.join(' · ');
   if(state.aiSuggestions.length){state.scanFeedback='Possible label matches found. Confirm the exact product.';return '';}
  }
  state.scanFeedback=hint&&!hint.ready?hint.hint:'Label text was unclear. Retake the front label or type the name.';
  return '';
 }
 const term=[label.name,label.pack].filter(Boolean).join(' ').slice(0,90).trim();
 const alternatives=[...new Set(label.candidates.filter(value=>value.toLowerCase()!==label.name.toLowerCase()))];
 state.search=term;state.lookup=null;
 state.aiSuggestions=alternatives.slice(0,3).map(name=>({label:[name,label.pack].filter(Boolean).join(' ').slice(0,90)}));
 state.scanFeedback='Label read. Check the matching brand and pack size.';
 const matched=state.products.filter(p=>p.active!==false&&!p.merged_into&&!barcodePackConflict(p)&&verifyCandidate({name:label.name,size:label.pack},p).match);
 const decision=evidenceDecision({labelPack:label.pack,signals:matched.map(p=>({id:p.id,kind:'ocr',score:Math.min(1,Math.max(0,Number(label.confidence)/100))}))},matched);
 if(decision.ids.length===1){const p=matched.find(x=>String(x.id)===decision.ids[0]);if(p){const suggestion=[p.name,p.pack_size&&!p.name.toLowerCase().includes(p.pack_size.toLowerCase())?p.pack_size:''].filter(Boolean).join(' ');state.aiSuggestions=[{label:suggestion},...state.aiSuggestions.filter(x=>x.label!==suggestion)].slice(0,3)}}
 // Label-only recognition is advisory; never initiate a catalog mutation.
 return '';
}
async function recognizeWithCloud(image){
 if(window.JOHAIRAH_FREE_AI_ONLY)return false; // Avoid paid cloud provider requests.
 try{
  if(!['image/jpeg','image/png','image/webp'].includes(image.type)||image.size>10*1024*1024)return false;
  const {data:{session}}=await db.auth.getSession();if(!session?.access_token)return false;
  let sample=image;
  // Resize phone photos before upload: faster, less bandwidth, under Vercel's body-size limit.
  try{
   const bitmap=await createImageBitmap(image);
   const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
   sample=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.81))||image;
  }catch{}
  if(sample.size>2700000)return false;
  const b64=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]||'');r.onerror=reject;r.readAsDataURL(sample)});
  const response=await fetch('/api/vision-search',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify({image:b64,mime_type:sample.type}),signal:AbortSignal.timeout(16000)});
  if(!response.ok)return false;
  const found=await response.json();if(!found.search_query||found.search_query.length<3)return false;
  state.search=found.search_query;const matches=smartSearch(state.search,state.products,2);state.lookup=null;state.scanIdentity=matches.length===1?verifyCandidate({name:found.name,brand:found.brand,size:found.size},matches[0]):null;
  if(matches.length===1&&state.scanIdentity?.match)state.aiSuggestions=[{label:matches[0].name,score:1}];
  state.referenceIndex=null;state.staffEstimate=null;
  state.ocrText=[found.brand,found.name,found.size].filter(Boolean).join(' · ');
  render();schedulePublicSearch(state.search,true);
  warn('AI suggestion found. Check packaging and size.',true);return true;
 }catch{return false}
}
// Shared photo pathway: Lens upload, live-camera capture, and scanner upload.
window.JohairahUnifiedLookup={
 identifyPhoto:image=>identifyVisualProduct(image),
 isCurrentPhoto:file=>state.page==='lookup'&&file===state.scanPhotoFile,
 applyIdentity(a,{fromPhoto=false,forceView=false}={}){
  if(state.page!=='lookup'||!a||!String(a.name||'').trim())return false;
  const normalized={name:String(a.name).trim().slice(0,130),brand:String(a.brand||'').trim().slice(0,80),size:String(a.size||'').trim().slice(0,45),specs:Array.isArray(a.specs)?a.specs.map(x=>String(x).slice(0,100)).slice(0,3):[]};
  state.aiReference=normalized;state.staffEstimate=null;
  if(forceView){state.lookup=null;state.referenceIndex=null;showPriceDialog(document.activeElement);return true;}
  if(fromPhoto){
   state.search=(normalized.size&&!normalized.name.toLowerCase().includes(normalized.size.toLowerCase())?normalized.name+' '+normalized.size:normalized.name).slice(0,100);
   state.lookup=null;state.referenceIndex=null;
   render();schedulePublicSearch(state.search,true);
  }else{
   // Don't replace an Owner-approved selection with an AI guess.
   const hint=[normalized.name,normalized.size].filter(Boolean).join(' ').trim();
   if(hint!==state.search && !state.lookup&&!selectedPublic()){state.search=hint.slice(0,90);render();schedulePublicSearch(state.search,true)}
   if(!state.lookup&&!selectedPublic()){const panel=$('#pricePanel');if(panel){panel.innerHTML=priceDetailView();bindEstimateForm();}}
  }
  return true;
 },
 searchBarcode:code=>window.JohairahUnifiedAI?.runSearch?.({query:String(code),force:true}),
};
async function identifyVisualProduct(image){
 if(!image||!['image/jpeg','image/png','image/webp'].includes(image.type))throw Error('Choose a JPG, PNG or WebP image.');
 if(image.size>10*1024*1024)throw Error('Image must be under 10 MB.');
 if(state.scanPreviewUrl)URL.revokeObjectURL(state.scanPreviewUrl);
 onlineController?.abort();clearTimeout(onlineTimer);fallbackQuery='';
 state.scanPreviewUrl=URL.createObjectURL(image);state.scanPhotoFile=image;
 state.search='';state.lookup=null;state.referenceIndex=null;state.aiReference=null;state.externalResults=[];
 state.scanPreviewPending=true;state.aiSuggestions=[];state.scanIdentity=null;state.ocrText='';state.scanFeedback='';
 render();
 const current=()=>['lookup','checkout'].includes(state.page)&&state.scanPhotoFile===image;
 let code='';
 try{
  let multiple=(await detectPhotoBarcodes(image)).filter(code=>validGtin(code)||state.products.some(p=>p.active!==false&&!p.merged_into&&String(p.barcode||'')===code));
  const useWasm=!multiple.length&&typeof BarcodeDetector==='undefined'&&!navigator.connection?.saveData;
  if(useWasm&&current())multiple=(await wasmBarcodeCandidates(image)).filter(validGtin);
  if(!current())return;
  multiple=multiple.filter((code,i,all)=>!all.slice(0,i).some(previous=>previous===code||barcodeEquivalent(previous,code)));
  if(multiple.length>1){const rows=exactMultiMatches(multiple,state.products.filter(p=>!barcodePackConflict(p)),barcodeEquivalent);state.scanFeedback='Multiple barcodes detected · select one to review';state.scanPreviewPending=false;render();const d=document.createElement('dialog');d.className='j450-command-dialog';d.setAttribute('aria-label','Detected products');const h=document.createElement('h2');h.textContent='Detected barcodes';d.append(h);const hint=document.createElement('p');hint.textContent='Review each result. No items were added automatically.';d.append(hint);for(const row of rows){const btn=document.createElement('button');btn.type='button';const hold=cokeZeroScanHold1049(row.code,row.product?[row.product]:[]);btn.textContent=(hold||row.product?.name||(row.ambiguous?'Ambiguous match':'Save unmatched barcode'))+' · '+row.code;btn.disabled=Boolean(hold)||row.ambiguous||(!row.product&&!validGtin(row.code));btn.onclick=()=>{if(!current())return;if(!row.product){const feedback=savedBarcodeScans.remember(row.code);btn.textContent=feedback?'Saved for barcode check · '+row.code:'Could not save · '+row.code;btn.disabled=Boolean(feedback);return;}d.close();state.lookup=row.product;state.referenceIndex=null;state.activeProductPhoto=null;state.aiReference=null;state.staffEstimate=null;showPriceDialog()};d.append(btn)}const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=()=>d.close();d.append(close);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();return}
  code=multiple[0]||await readBarcodeFromPhoto(image,{skipWasm:useWasm});
  if(!current())return;
  if(!code)code=await recognizeLabel(image);
  if(current()&&!code&&!state.search&&!state.aiSuggestions.length&&!state.offline&&state.page==='lookup'&&navigator.onLine){const uid=state.user?.id,epoch=authRefreshVersion,active=()=>current()&&state.user?.id===uid&&authRefreshVersion===epoch&&state.page==='lookup';if(uid&&photoCloudConsent(uid)){const sample=await publicPhotoSample(image);if(sample&&active()){const result=await geminiTask(db,uid,{task:'photo',image:sample,consent:true,nonce:crypto.randomUUID()},active);const p=result?.result;if(active()&&p?.name){const term=[p.brand&&!p.name.toLowerCase().includes(p.brand.toLowerCase())?p.brand:'',p.name,p.size&&!p.name.toLowerCase().includes(p.size.toLowerCase())?p.size:''].filter(Boolean).join(' ').slice(0,90);state.aiSuggestions=[{label:term}];state.search=term;state.scanFeedback='Gemini label suggestion · confirm exact product';}}}}
 }finally{
  if(current()){
   state.scanPreviewPending=false;
   if(code){state.scanFeedback='Barcode read from photo';lookupCode(code);}
   else{
    render();
    if(state.search.trim())schedulePublicSearch(state.search,true);
   }
  }
 }
}
function clearScanPhoto(){
 if(state.scanPreviewUrl)URL.revokeObjectURL(state.scanPreviewUrl);
 state.scanPreviewUrl=null;state.scanPhotoFile=null;state.scanPreviewPending=false;
 state.scanFeedback='';state.ocrText='';state.aiSuggestions=[];
}
function scanCamera(event){
 if(state.scanning)return;
 const opener=event?.currentTarget||document.activeElement;
 const lookupMode=state.page==='lookup',scanUid897=state.user?.id,scanRole897=state.profile?.role,scanCurrent897=()=>releaseScope897(scanUid897,scanRole897,!!state.profile,{id:state.user?.id,role:state.profile?.role});
 if(!scanCurrent897())return;
 const modal=document.createElement('div');modal.className='modalcover scan-cover scan-classic-v285 scan-compact-v286 scan-fill-v287 j311-scanner j330-scanner j360-camera j410-scanner premium-scanner670 flow-scanner700';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','scannerTitle');
 modal.innerHTML=`<div class="modal camera-modal"><div class="sectiontop"><div class="scan-title-group"><h2 id="scannerTitle">Scan product</h2></div><button type="button" class="scan-icon-control" id="closeScan" aria-label="Close scanner">${uiIcon('close')}</button></div>
  <div class="camera-stage"><video autoplay muted playsinline disablepictureinpicture aria-label="Live camera preview"></video><span class="j27-camera-frame" aria-hidden="true"></span><span class="j311-camera-dot" aria-hidden="true"></span><span class="j330-scan-beam" aria-hidden="true"></span><span class="j360-camera-indicator" aria-hidden="true"></span></div>
  <p class="camera-status" id="cameraStatus" role="status">Starting camera…</p>
  <div class="scan-live-status"><span id="scanQualityTip" data-condition="checking"></span></div><div class="scan-preference">
  ${lookupMode?`<label class="scan-auto-option"><input id="autoIdentifyLabel" type="checkbox" checked> Auto-read labels</label>`:''}
  ${!lookupMode?`<label class="scan-auto-option"><input id="keepScanningProducts" type="checkbox" checked> Continuous scanning</label>`:''}</div>
  <div class="layout-actions classic-scan-actions j311-scan-dock"><button type="button" class="btn" id="readLabelNow" aria-label="Capture product" disabled><span class="j311-shutter" aria-hidden="true"></span><span class="j311-scan-label">Capture</span></button><label class="btn outline scan-upload-button" title="Upload photo">${uiIcon('image')} Upload<input type="file" id="cameraImageInput" accept="image/jpeg,image/png,image/webp" aria-label="Upload product photo"></label><button type="button" class="btn light" id="switchCamera" disabled>${uiIcon('refresh')} Flip</button><button type="button" class="btn light" id="toggleTorch" hidden>${uiIcon('smart')} Flash</button></div>
  <form id="manualBarcodeForm" class="camera-manual-entry"><label class="scan-manual-label sr-only" for="manualBarcodeInput">Manual barcode</label><div class="camera-manual-row"><input id="manualBarcodeInput" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="48" aria-describedby="cameraStatus" placeholder="Barcode or SKU"><button type="submit" class="btn outline">Find item</button></div></form></div>`;
 document.body.append(modal);associateLabels896(modal);state.scanning=true;feedback892.unlock(state.user?.id);closeScanner897=close;focusWithinDialog(modal);
 const video=modal.querySelector('video'),status=modal.querySelector('#cameraStatus'),tip=modal.querySelector('#scanQualityTip');
 const captureButton=modal.querySelector('#readLabelNow'),flip=modal.querySelector('#switchCamera'),torch=modal.querySelector('#toggleTorch');
 let stream,controls,decodeTimer,qualityTimer,run=0,closed=false,capturing=false,torchOn=false;
 let facing='environment',seen='',seenAt=0,reads=0,lastAccepted='',lastAcceptedAt=0;
 const manual=modal.querySelector('#manualBarcodeInput'),viewport=window.visualViewport;
 function updateScannerViewport(){const height=Math.round(viewport?.height||innerHeight);if(height>0)modal.style.setProperty('--j498-viewport',height+'px');modal.dataset.keyboard=String(document.activeElement===manual&&innerHeight-height>110);}
 function suspendScanner(){if(closed)return;if(document.hidden){run++;stop();captureButton.disabled=true;flip.disabled=true;torch.hidden=true;status.textContent='Camera paused';}else{updateScannerViewport();void start();}}
 viewport?.addEventListener('resize',updateScannerViewport);window.addEventListener('resize',updateScannerViewport);manual.addEventListener('focus',updateScannerViewport);manual.addEventListener('blur',updateScannerViewport);document.addEventListener('visibilitychange',suspendScanner);updateScannerViewport();
 const updateTip=(message,condition)=>{
  const short={dark:'Low light',glare:'Glare',moving:'',soft:'',ready:'',checking:''}[condition]??'';
  if(tip.textContent!==short)tip.textContent=short;
  tip.dataset.condition=condition;modal.querySelector('.camera-stage')?.setAttribute('data-ready',String(condition==='ready'));
 };
 function stop(){
  clearTimeout(decodeTimer);clearInterval(qualityTimer);
  try{controls?.stop();}catch{}
  releaseCamera(stream,video);controls=null;stream=null;
 }
 function close(){
  if(closed)return;
  closed=true;run++;state.scanning=false;if(closeScanner897===close)closeScanner897=null;stop();
  document.removeEventListener('keydown',escape);window.removeEventListener('pagehide',close);
  document.removeEventListener('visibilitychange',suspendScanner);viewport?.removeEventListener('resize',updateScannerViewport);window.removeEventListener('resize',updateScannerViewport);manual.removeEventListener('focus',updateScannerViewport);manual.removeEventListener('blur',updateScannerViewport);
  modal.remove();if(opener?.isConnected)opener.focus({preventScroll:true});
 }
 function escape(e){if(e.key==='Escape'){e.preventDefault();close();}}
 document.addEventListener('keydown',escape);window.addEventListener('pagehide',close);
 modal.querySelector('#closeScan').onclick=close;
 modal.querySelector('#closeScan').focus();
 modal.addEventListener('click',e=>{if(e.target===modal)close();});
 function known(code){return state.products.some(p=>p.active!==false&&!p.merged_into&&!barcodePackConflict(p)&&(barcodeEquivalent(p.barcode,code)||String(p.sku||'').toLowerCase()===code.toLowerCase()));}
 function found(raw){
  const code=String(raw||'').trim();
  if(!scanCurrent897()){close();return}if(closed||document.hidden||document.activeElement===manual||!code||!validGtin(code)&&!known(code))return;
  const now=Date.now();reads=code===seen&&now-seenAt<2500?reads+1:1;seen=code;seenAt=now;
  if(reads<2){updateTip('Confirming barcode…','ready');return;}
  const continuous=state.page==='checkout'&&modal.querySelector('#keepScanningProducts')?.checked;
  if(continuous){
   if(code===lastAccepted&&now-lastAcceptedAt<4200)return;
   lastAccepted=code;lastAcceptedAt=now;reads=0;seen='';
   const before=state.cart.reduce((n,x)=>n+x.qty,0);clearScanPhoto();const result=lookupCode(code);const after=state.cart.reduce((n,x)=>n+x.qty,0);
   const added=scannerOutcome(before,after)==='added';if(added)feedback892.play(state.user?.id,'scan',{hidden:document.hidden});status.textContent=result?.hold||(added?'Product added · '+after+' items':'No unique approved match');if(added){const stage=modal.querySelector('.camera-stage');stage?.classList.remove('j330-detected');requestAnimationFrame(()=>stage?.classList.add('j330-detected'));}
   return;
  }
  feedback892.play(state.user?.id,'scan',{hidden:document.hidden});close();clearScanPhoto();lookupCode(code);
 }
 modal.querySelector('#manualBarcodeForm').onsubmit=e=>{
  e.preventDefault();const code=modal.querySelector('#manualBarcodeInput').value.trim();
  if(!code)return;
  if(!known(code)&&!validGtin(code)){status.textContent='Enter a valid barcode or existing store SKU.';return;}
  if(state.page==='checkout'&&modal.querySelector('#keepScanningProducts')?.checked){
   const before=state.cart.reduce((n,x)=>n+x.qty,0);clearScanPhoto();const result=lookupCode(code);
   modal.querySelector('#manualBarcodeInput').value='';
   status.textContent=result?.hold||(scannerOutcome(before,state.cart.reduce((n,x)=>n+x.qty,0))==='added'?'Product added. Enter the next barcode.':'No unique approved product added. Check the catalog.');
  }else{close();clearScanPhoto();lookupCode(code);}
 };
 async function capture(){
  if(closed||capturing)return;
  const activeRun=run;
  capturing=true;captureButton.disabled=true;
  try{
   const photo=await captureProductFrame(video);
   if(closed||activeRun!==run)return;
   if(!photo){status.textContent='Camera is not ready. Try again or upload a photo.';return;}
   close();await task(()=>identifyVisualProduct(photo));
  }finally{capturing=false;if(!closed&&activeRun===run)captureButton.disabled=false;}
 }
 captureButton.onclick=()=>void capture();
 modal.querySelector('#cameraImageInput').onchange=e=>{
  const file=e.target.files?.[0];
  if(!file)return;
  if(file.size>10*1024*1024){status.textContent='Choose a photo under 10 MB.';return;}
  close();void task(()=>identifyVisualProduct(file));
 };
 torch.onclick=async()=>{
  const track=stream?.getVideoTracks()[0];
  if(!track?.getCapabilities?.().torch)return;
  try{await track.applyConstraints({advanced:[{torch:!torchOn}]});torchOn=!torchOn;torch.setAttribute('aria-pressed',String(torchOn));}
  catch{status.textContent='Flashlight control is unavailable on this camera.';}
 };
 flip.onclick=()=>{facing=facing==='environment'?'user':'environment';void start();};
 async function start(){
  const activeRun=++run;
  const active=()=>!closed&&run===activeRun;
  stop();seen='';reads=0;seenAt=0;capturing=false;torchOn=false;
  torch.hidden=true;torch.setAttribute('aria-pressed','false');flip.disabled=true;captureButton.disabled=true;
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera not supported');
   const nextStream=await acquireCamera({mode:'product',facing,current:active});
   if(!nextStream||!active()){releaseCamera(nextStream);return;}
   stream=nextStream;video.srcObject=stream;await video.play();
   if(!active())return;
   torch.hidden=!stream.getVideoTracks()[0]?.getCapabilities?.().torch;void configureCameraFocus(stream.getVideoTracks()[0]);
   flip.disabled=false;captureButton.disabled=false;
  }catch{
   if(active()){stop();status.textContent='Camera unavailable. Upload a photo or enter the barcode.';}
   return;
  }
  status.textContent='Ready';
  updateTip('Checking camera clarity…','checking');
  const sample=scanQualitySampler(),startedAt=Date.now();
  let readyFrames=0;
  qualityTimer=setInterval(()=>{
   if(!active()||document.hidden||document.activeElement===manual||capturing||video.readyState<2||Date.now()-seenAt<1800)return;
   const quality=sample(video,video.videoWidth,video.videoHeight);
   if(!quality)return;
   readyFrames=quality.ready?readyFrames+1:0;
   updateTip(quality.hint,quality.condition);
   if(lookupMode&&Date.now()-startedAt>=4500&&readyFrames>=2&&modal.querySelector('#autoIdentifyLabel')?.checked)void capture();
  },900);
  try{
   if(typeof BarcodeDetector!=='undefined'){
    const available=await BarcodeDetector.getSupportedFormats?.()||[];
    if(!active())return;
    const formats=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf','qr_code','data_matrix'].filter(format=>available.includes(format));
    if(formats.length){
     const detector=new BarcodeDetector({formats});
     const decode=async()=>{
      if(!active())return;
      if(!document.hidden)try{for(const hit of await detector.detect(video))if(active())found(hit.rawValue);}catch{}
      if(active())decodeTimer=setTimeout(decode,260);
     };
     void decode();return;
    }
   }
   const {BrowserMultiFormatReader}=await import('https://esm.sh/@zxing/browser@0.1.5');
   if(!active())return;
   const reader=new BrowserMultiFormatReader();
   const controller=await reader.decodeFromStream(stream,video,(result)=>{if(active()&&result)found(result.getText());});
   if(!active())controller.stop();else controls=controller;
  }catch{if(active())status.textContent='Barcode reader unavailable. Identify the label or enter the barcode.';}
 }
 void start();
}
function cartAdd(id){if(state.busy)return;let it=state.cart.find(x=>x.id===id);const checked=validateCheckoutItems([{id,qty:(it?.qty||0)+1}],state.products);if(!checked.ok)return warn(checked.error);if(it)it.qty++;else state.cart.push({id,qty:1});recordRush872();if(!refreshCart623())render();const p=productBy(id),root=$('.store-cashier860'),source=[...document.querySelectorAll('[data-cartplus]')].find(b=>b.dataset.cartplus===id)?.closest('.cartline')?.querySelector('.immersive-cart-photo750 img');if(p)beltFeedback877(root,{name:p.name,source,allow:cashierMotion872});}

async function claimStaff(name,inviteCode){const{error}=await db.rpc('claim_staff_invite',{p_full_name:name.trim(),p_code:inviteCode.trim()});if(error)throw error;state.authMessage='Staff account activated. You can now look up prices.';await refreshAuth();warn('Staff account activated',true)}
function openPriceDialog(p){if(!p||!owner()||state.offline)return;const evidence871=supplierUnitEvidence(p),c=evidence871.hasReceipts?evidence871.baseline:costOf(p.id);const modal=document.createElement('div');modal.className='modalcover';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.innerHTML=`<div class="modal"><div class="sectiontop"><div><span class="eyebrow">OWNER PRICE APPROVAL</span><h2>Update selling price</h2></div><button type="button" class="btn outline small" id="closePriceModal">✕ Close</button></div><p class="muted">${html(p.name)}</p><div class="subtle" style="margin:14px 0">Recorded unit cost: <b>${c>0?peso(c):'Not recorded'}</b></div><form id="setPriceForm"><div class="field"><label>Approved selling price (₱)</label><input type="number" name="price" min="0" step="0.01" required value="${html(p.selling_price)}"/></div><p class="hints">This changes future sales only; historical sale prices are preserved.</p><div class="layout-actions"><button type="submit" class="btn">Approve & save price</button></div></form><div class="living-price871"><strong>Price impact preview</strong><label>Illustrative units<input type="number" min="1" max="100000" step="1" value="1" id="priceQty871"></label><output id="priceImpact871" aria-live="polite"></output><div class="luxe-margin980" aria-hidden="true"><span id="luxeMarginFill980"></span></div><small id="luxeMarginLabel980" role="status"></small><small>Estimated gross profit using recorded cost, before expenses. Preview only.</small><details class="discount-preview873"><summary>Discount scenario</summary><label>Hypothetical discount (%)<input id="discountRate873" type="number" min="0" max="90" step="1" value="5"></label><output id="discountResult873" aria-live="polite"></output><small>Based on the current approved price. No discount is saved or applied.</small><label>Minimum gross margin (%)<input id="marginFloor880" type="number" min="0" max="99" step="1" value="10"></label><output id="discountFloor880" aria-live="polite"></output><div id="discountScenarios889" class="discount-scenarios889" role="group" aria-label="Illustrative discounts that meet target margin"></div><small>Illustrative gross margin using recorded cost, before expenses. Never changes prices automatically.</small></details></div></div>`;modal.setAttribute('aria-label','Update selling price');document.body.append(modal);associateLabels896(modal);modal.querySelector('#closePriceModal').onclick=()=>modal.remove();modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});const form871=modal.querySelector('form'),impact871=()=>{const v=pricePreview871(c,form871.elements.namedItem('price').value,modal.querySelector('#priceQty871').value);modal.querySelector('#priceImpact871').textContent=v?'Gross per unit '+peso(v.unit/100)+' · Total '+peso(v.total/100)+' · Margin '+(v.margin===null?'—':v.margin.toFixed(1)+'%'):'A positive recorded cost and valid price/quantity are required.';const fill=modal.querySelector('#luxeMarginFill980'),label=modal.querySelector('#luxeMarginLabel980');if(fill&&label){const m=v?.margin;fill.style.width=(Number.isFinite(m)?Math.max(0,Math.min(100,m)):0)+'%';fill.dataset.loss=String(Boolean(v&&v.unit<0));label.textContent=Number.isFinite(m)?(m<0?'Below recorded cost · ':'Estimated gross margin · ')+m.toFixed(1)+'%':'Margin unavailable'}};form871.addEventListener('input',impact871);modal.querySelector('#priceQty871').addEventListener('input',impact871);impact871();const discount873=()=>{const v=discountPreview873(c,p.selling_price,modal.querySelector('#discountRate873').value,modal.querySelector('#priceQty871').value),out=modal.querySelector('#discountResult873');out.textContent=v?'Preview '+peso(v.price/100)+' · Savings '+peso(v.savings/100)+'/unit · Gross profit '+peso(v.total/100)+(v.belowCost?' · Below recorded cost':''):'Enter a valid discount and quantity; positive recorded cost required.';out.dataset.belowCost=String(Boolean(v?.belowCost))};const floor880=()=>{const v=discountLimit880(c,p.selling_price,modal.querySelector('#marginFloor880').value);modal.querySelector('#discountFloor880').textContent=!v?'A positive recorded cost, approved price and valid margin are required.':v.possible?'Minimum price '+peso(v.floor/100)+' · Maximum illustrative discount '+v.maxDiscount+'%':'Approved price is below the selected margin floor ('+peso(v.floor/100)+').'};const scenarios889=()=>{floor880();const host=modal.querySelector('#discountScenarios889'),rows=discountScenarios889(c,p.selling_price,modal.querySelector('#marginFloor880').value);host.replaceChildren(...rows.map(v=>{const button=document.createElement('button');button.type='button';button.className='btn outline small';button.textContent=v.discount+'% · '+peso(v.cents/100)+' · '+v.margin.toFixed(1)+'% margin';button.onclick=()=>{modal.querySelector('#discountRate873').value=String(v.discount);discount873()};return button}));if(!rows.length)host.textContent='No illustrative discount meets this margin with the recorded cost.'};modal.querySelector('#marginFloor880').addEventListener('input',scenarios889);scenarios889();modal.querySelector('#discountRate873').addEventListener('input',discount873);modal.querySelector('#priceQty871').addEventListener('input',discount873);discount873();modal.querySelector('form').onsubmit=e=>{e.preventDefault();const value=Number(new FormData(e.currentTarget).get('price'));if(!Number.isFinite(value)||value<0)return warn('Enter a valid price');task(async()=>{const {error}=await db.from('products').update({selling_price:Math.round(value*100)/100}).eq('id',p.id);if(error)throw error;modal.remove();warn('Price approved',true);await load()})}}
/* One product-management screen: details, selling price and verified product image.
   Deletes archive a product, preserving past sales, receipts and traceability. */
function openEditProductDialog(p){
 if(!p||!owner())return;
 document.querySelector('#editExistingProduct')?.remove();
 document.documentElement.classList.remove('product-manager-open');
 document.body.classList.remove('product-manager-open');
 const cover=document.createElement('div');
 cover.className='modalcover product-manager-cover j362-manager';
 cover.id='editExistingProduct';
 cover.setAttribute('role','dialog');
 cover.setAttribute('aria-modal','true');
 cover.setAttribute('aria-label','Manage catalog product');
 const stockCount=Number(state.stock.find(x=>x.product_id===p.id)?.on_hand||0);
 const recordedCost=costOf(p.id),packConflict=recordedPackConflict(p,canonicalPack);
 cover.innerHTML='<div class="modal product-manager-modal" tabindex="-1">'+
  '<div class="product-manager-head"><div><h2>Manage product</h2></div>'+
  '<button type="button" class="product-manager-close" id="closeExistingProduct" aria-label="Close product manager">'+uiIcon('close')+'</button></div>'+
  '<div class="product-manager-intro j360-studio-intro j361-studio" data-palette="'+productShowcasePalette(p)+'" data-immersive-tone750="'+immersiveTone750(categoryOf(p))+'"><button type="button" class="j360-studio-photo" id="j360ZoomPhoto" aria-label="View product photograph">'+photo(p,'hero')+'</button><div class="j362-product-identity"><strong>'+html(catalogDisplayName(p.name))+'</strong><small>'+html(p.pack_size||p.unit||'')+'</small>'+
  '<span class="j361-manager-price">'+peso(p.selling_price)+'</span><span class="tag '+(p.active===false?'warn':'ok')+'">'+(p.active===false?'Archived':'Active')+'</span></div></div>'+
  '<nav class="j330-manager-nav" aria-label="Product sections"><button type="button" data-j330-section="details" aria-current="true">Details</button><button type="button" data-j330-section="price">Price</button><button type="button" data-j330-section="photo">Image</button><button type="button" data-j330-section="actions">Actions</button></nav><div class="product-manager-scroll">'+
  '<form id="editExistingProductForm" class="product-manager-form">'+
   '<section class="product-manager-section" data-j330-target="details" aria-label="Product details"><div class="product-manager-section-heading"><h3>Details</h3></div>'+
    '<div class="edit-product-fields">'+
     '<div class="field wide"><label>Product name<input name="name" required maxlength="180" value="'+html(p.name)+'"></label></div>'+
     '<div class="field"><label>Barcode<input name="barcode" maxlength="14" inputmode="numeric" value="'+html(p.barcode||'')+'"></label></div>'+
     '<div class="field"><label>SKU<input name="sku" required maxlength="65" value="'+html(p.sku||'')+'"></label></div>'+
     '<div class="field"><label>Brand<input name="brand" maxlength="100" value="'+html(p.brand||'')+'"></label></div>'+
     '<div class="field"><label>Pack size<input name="pack_size" maxlength="50" placeholder="e.g. 200ml" value="'+html(p.pack_size||'')+'"></label></div>'+
     '<div class="field"><label>Category<select name="category">'+categoryOptions(p)+'</select></label></div>'+
     '<div class="field"><label>Stock unit<select name="unit">'+[...new Set(['piece','pack','loaf','kg',p.unit].filter(Boolean))].map(u=>'<option value="'+html(u)+'" '+(u===p.unit?'selected':'')+'>'+html(u)+'</option>').join('')+'</select></label></div>'+
     '<div class="field"><label>Other search names<input name="aliases" value="'+html((p.aliases||[]).join(', '))+'" placeholder="Separate with commas"></label></div>'+
     '<div class="field wide"><label>Description<textarea name="description" maxlength="400" rows="2">'+html(p.description||'')+'</textarea></label></div>'+
    '</div>'+(packConflict?'<p class="j523-pack-warning" role="status">Name and recorded pack size differ. Confirm the actual selling package before changing either field.</p>':'')+'</section>'+
   '<section class="product-manager-section" data-j330-target="price" aria-label="Selling price">'+
    '<div class="product-manager-section-heading"><h3>Price</h3><small>Owner approved</small></div>'+
    '<div class="product-manager-price-grid"><div class="field"><label>Approved selling price (₱)<input name="price" type="number" inputmode="decimal" min="0" max="200000" step="0.01" required value="'+html(p.selling_price)+'"></label></div>'+
    '<div class="product-manager-cost"><small>Recorded average unit cost</small><strong>'+(recordedCost>0?peso(recordedCost):'—')+'</strong>'+
    '<small>'+ (recordedCost>0?'From posted supplier receipts':'No verified supplier cost yet')+'</small></div></div>'+
    '<div class="j360-margin" id="j360Margin" role="status"></div><p class="hints">Future sales only; history is unchanged.</p></section>'+
  '</form>'+
  '<section class="product-manager-section product-manager-media" data-j330-target="photo" aria-label="Automatic product image">'+
   '<div class="product-manager-section-heading"><h3>Product image</h3><small>Automatic</small></div>'+
   '<div class="manager-photo-summary"><div class="manager-photo-preview">'+photo(p,'medium')+'</div>'+
   '<div class="manager-photo-help"><strong>Automatic image enhancement</strong>'+
   ''+
   '<span class="manager-photo-source">'+html(p.metadata_source||'Catalog verification enabled')+'</span></div></div>'+

   '<div class="field product-manager-image-link"><label>Image URL (optional fallback)<input form="editExistingProductForm" name="image_url" type="url" maxlength="700" placeholder="https://..." value="'+html(displayCatalogPhotoUrl(p.image_url))+'"></label><small id="productImageUrlHint" role="status">Public HTTPS image or retailer link.</small></div>'+
  '</section>'+
  '<details class="product-manager-danger j313-danger" data-j330-target="actions"><summary>Product actions</summary><div class="j313-danger-body"><small>Sales and receipt history are preserved.</small>'+
   (p.active===false?(!p.merged_into?'<button type="button" class="btn outline small" id="restoreFromManager">'+uiIcon('restore')+' Restore product</button>':'')+'<button type="button" class="btn outline small product-delete-btn" id="deleteFromManager">'+uiIcon('trash')+' Remove from archived list</button>':
    '<button type="button" class="btn outline small product-delete-btn" id="archiveFromManager">'+uiIcon('archive')+' Archive product</button>')+'</div></details>'+
  '</div><div class="product-manager-save j312-savebar"><span id="productManagerSaveStatus" role="status"></span><button type="submit" form="editExistingProductForm" class="btn" id="saveProductManager">Save changes</button></div></div>';
 document.body.append(cover);associateLabels896(cover);focusWithinDialog(cover);
 cover.querySelectorAll('[data-j330-section]').forEach(b=>b.onclick=()=>{const target=cover.querySelector('[data-j330-target="'+b.dataset.j330Section+'"]');if(!target)return;if(target.tagName==='DETAILS')target.open=true;const scroll=cover.querySelector('.product-manager-scroll');if(scroll){const top=target.getBoundingClientRect().top-scroll.getBoundingClientRect().top+scroll.scrollTop-8;scroll.scrollTo({top,behavior:motionAllowed()?'smooth':'instant'})}cover.querySelectorAll('[data-j330-section]').forEach(x=>x.setAttribute('aria-current',String(x===b)))});
 // No position:fixed on body: desktop page remains usable after closing.
 const lockedY=window.scrollY;
 document.documentElement.classList.add('product-manager-open');
 document.body.classList.add('product-manager-open');
 const status=cover.querySelector('#productManagerSaveStatus');
 const close=()=>{
  cover.remove();
  document.documentElement.classList.remove('product-manager-open');
  document.body.classList.remove('product-manager-open');
  requestAnimationFrame(()=>window.scrollTo({top:lockedY,left:0,behavior:'instant'}));
  document.removeEventListener('keydown',escapeManager);
  document.querySelector('[data-editproduct="'+p.id+'"]')?.focus({preventScroll:true});
 };
 let dirty=false;const requestClose=()=>{if(state.busy)return;if(!dirty||confirm('Discard unsaved product changes?'))close()};const escapeManager=e=>{if(e.key==='Escape'&&!state.busy&&!document.querySelector('dialog[open]')){e.preventDefault();requestClose();}};
 document.addEventListener('keydown',escapeManager);
 cover.querySelector('#closeExistingProduct').onclick=requestClose;cover.addEventListener('input',()=>{dirty=true});cover.addEventListener('change',()=>{dirty=true});const margin=cover.querySelector('#j360Margin'),priceInput=cover.querySelector('input[name="price"]');const updateMargin=()=>{const value=recordedCost>0?unitMargin(priceInput.value,recordedCost):null;margin.textContent=value?'Unit gross profit: '+peso(value.profit)+(value.margin===null?'':' · '+value.margin.toFixed(1)+'% margin'):'Margin unavailable · verified cost required';margin.dataset.loss=String(Boolean(value&&value.profit<0))};priceInput.addEventListener('input',updateMargin);updateMargin();cover.querySelector('#j360ZoomPhoto').onclick=()=>openFloatingProductPhoto(cover.querySelector('.j360-studio-photo img'),cover.querySelector('#j360ZoomPhoto'));animateSpatialEntry(document.querySelector('[data-editproduct="'+CSS.escape(p.id)+'"]'),cover.querySelector('.j360-studio-photo'));
 const imageField=cover.querySelector('input[name="image_url"]');
 const imageHint=cover.querySelector('#productImageUrlHint');
 let photoEdited=false;
 imageField?.addEventListener('input',()=>{
  photoEdited=true;
  const value=imageField.value.trim();
  if(!imageHint)return;
  imageHint.textContent=googleImagesSharePage(value)
   ? 'Google Images link detected. Checked on save.'
   : 'Image checked on save.';
 });
 cover.addEventListener('click',e=>{if(e.target===cover&&!state.busy)requestClose()});
 bindAutomaticCategory(cover.querySelector('#editExistingProductForm'));
 cover.querySelector('#editExistingProductForm').onsubmit=e=>{
  e.preventDefault();
  if(state.busy)return;
  const values=form(e.currentTarget);
  const name=String(values.name||'').trim();
  const sku=String(values.sku||'').trim();
  const code=String(values.barcode||'').trim();
  const price=Number(values.price);
  const imageUrl=String(values.image_url||'').trim();
  if(!name||!sku)return warn('Product name and SKU are required.');
  if(!/^[A-Za-z0-9][A-Za-z0-9_-]{1,64}$/.test(sku))return warn('Enter a valid SKU (2–65 letters, numbers, - or _).');
  if(code&&!validGtin(code))return warn('Enter a valid EAN or UPC barcode or leave it blank.');
  if(!String(values.price).trim()||!Number.isFinite(price)||price<0||price>200000)return warn('Enter a valid selling price.');
  if(imageUrl&&!/^https:\/\/[^\s]+$/i.test(imageUrl))return warn('Image URL must start with HTTPS.');
  // Google Shares, retailer pages and all public HTTPS photo hosts are now
  // resolved or checked during saving. Do not reject by website name.
  const submit=cover.querySelector('#saveProductManager');
  submit.disabled=true;submit.textContent='Saving…';status.textContent='';
  task(async()=>{
   // Accept any public HTTPS image host. Product pages and Google Image
   // shares are first converted to the actual picture URL by the read-only
   // server resolver; the browser checks if the resulting image displays.
   let actualImageUrl=imageUrl,photoPage='';
   if(imageUrl&&(photoEdited||imageUrl!==(p.image_url||''))){
    status.textContent='Resolving product photo…';
    const isPage=googleImagesSharePage(imageUrl)||
      /^https:\/\/(?:store\.iloilosupermart\.com\/product\/|www\.citimartdelivery\.com\.ph\/products\/|staluciagrocers\.com\/products\/)/i.test(imageUrl);
    let resolved=isPage?await resolveImageLink(imageUrl):null;
    if(resolved?.image_url){
     actualImageUrl=resolved.image_url;
     photoPage=resolved.source_url||'';
    }
    status.textContent='Checking image display…';
    let dims=await imageSize(actualImageUrl);if(!dims){try{if(cutoutProxyHosts.has(new URL(actualImageUrl).hostname))dims=await imageSize('/api/image-proxy?url='+encodeURIComponent(actualImageUrl));}catch{}}
    if(!dims&&!isPage){
     resolved=await resolveImageLink(imageUrl);
     if(resolved?.image_url&&resolved.image_url!==actualImageUrl){
      actualImageUrl=resolved.image_url;photoPage=resolved.source_url||'';
      dims=await imageSize(actualImageUrl);
     }
    }
    if(!dims||dims.width<40||dims.height<40){
     status.textContent='Unable to load this image.';
     throw Error('This link could not be displayed as a product picture. Try an original product photo or its source retailer page.');
    }
   }
   const photoChanged=photoEdited||actualImageUrl!==(p.image_url||'');
   const revision=photoChanged&&actualImageUrl?crypto.randomUUID():null;
   let backupPath='';
   if(revision){status.textContent='Saving a durable copy of the selected photo…';backupPath=await saveOwnerPhotoBackup(p,actualImageUrl,revision);}
   const {data,error}=await db.from('products').update({
    name,sku,barcode:code||null,brand:String(values.brand||'').trim()||null,
    pack_size:String(values.pack_size||'').trim()||null,
    ...productCategoryFields(values),
    unit:values.unit,
    aliases:String(values.aliases||'').split(',').map(x=>x.trim()).filter(Boolean),
    description:String(values.description||'').trim()||null,
    image_url:actualImageUrl||null,
    image_url_locked:photoEdited||actualImageUrl!==(p.image_url||'')?Boolean(actualImageUrl):Boolean(p.image_url_locked),
    ...(photoChanged?{photo_revision:revision,image_backup_path:backupPath||null}:{}),
    ...(actualImageUrl!==(p.image_url||'')?{image_source_url:photoPage||null}:{}),
    selling_price:Math.round(price*100)/100
   }).eq('id',p.id).select('id').single();
   if(error||!data){if(backupPath)await removeOwnerPhotoBackup(backupPath);if(error)throw error;throw Error('Product no longer exists');}
   if(owner()&&state.user?.id){const uid=state.user.id,epoch=authRefreshVersion;void publishOwnerCorrection(db,uid,p,{name,barcode:code,pack_size:String(values.pack_size||'').trim()},()=>state.user?.id===uid&&authRefreshVersion===epoch&&owner());}
   if(photoChanged){await invalidateOwnerPhoto(p,actualImageUrl);if(p.image_backup_path&&p.image_backup_path!==backupPath)await removeOwnerPhotoBackup(p.image_backup_path);if(p.auto_image_backup_path)await removeOwnerPhotoBackup(p.auto_image_backup_path);}
   dirty=false;status.textContent='Saved';warn(photoChanged&&actualImageUrl&&!backupPath?'Product saved · external photo retained; permanent copy unavailable':photoChanged&&backupPath?'Product saved · photo permanently backed up':'Product details and price saved',true);
   close();await load();
  }).finally(()=>{if(submit.isConnected){submit.disabled=false;submit.textContent='Save product changes';}});
 };
 cover.querySelector('#archiveFromManager')?.addEventListener('click',()=>{if(!dirty||confirm('Discard unsaved edits and archive this product?'))void setCatalogProductActive(p,false,close)});
 cover.querySelector('#restoreFromManager')?.addEventListener('click',()=>{if(!dirty||confirm('Discard unsaved edits and restore this product?'))void setCatalogProductActive(p,true,close)});
 cover.querySelector('#deleteFromManager')?.addEventListener('click',()=>{if(!dirty||confirm('Discard unsaved edits and remove this archived product?'))void removeArchivedProductFromList(p,close)});
 cover.querySelector('.product-manager-modal')?.focus({preventScroll:true});
}
function setCatalogProductActive(p,makeActive,onSuccess){
 if(!p||!owner()||state.offline||state.busy)return;
 const trigger=document.activeElement;
 const action=makeActive?'Restore':'Archive';
 const dialog=document.createElement('dialog');
 dialog.className='saved-scans-dialog catalog-action-dialog';
 dialog.setAttribute('aria-label',action+' product');
 dialog.innerHTML='<header><h2>'+action+' product</h2></header><form>'+
  '<strong>'+html(p.name)+'</strong><p>'+(makeActive?'Return this item to the active catalog.':
  'Move this item to Archived. You can restore it later. Sales and receipts stay in the history.')+'</p>'+
  '<p class="catalog-action-error" role="alert" hidden></p><div class="actions">'+
  '<button type="button" class="btn outline" autofocus>Cancel</button>'+
  '<button type="submit" class="btn">'+action+'</button></div></form>';
 const form=dialog.querySelector('form');
 const message=form.querySelector('[role="alert"]');
 const submit=form.querySelector('[type="submit"]');
 const cancel=form.querySelector('[type="button"]');
 cancel.onclick=()=>dialog.close();
 dialog.addEventListener('cancel',event=>{if(submit.disabled)event.preventDefault();});
 dialog.addEventListener('close',()=>{dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true});},{once:true});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(state.busy)return;
  submit.disabled=cancel.disabled=true;
  message.hidden=true;
  void task(async()=>{
   try{
    const {data,error}=await db.rpc('set_catalog_product_active',{p_id:p.id,p_active:makeActive});
    if(error)throw error;
    if(data?.active!==makeActive)throw Error('The product status could not be confirmed.');
    state.cart=state.cart.filter(item=>item.id!==p.id);
    dialog.close();
    onSuccess?.();
    state.products=state.products.map(item=>item.id===p.id?{...item,active:makeActive,archive_hidden_at:makeActive?null:item.archive_hidden_at}:item);
    persistApprovedCache();refreshProductCatalogPanel();
    warn(makeActive?'Product restored':'Product moved to Archived',true);
   }catch(error){
    message.textContent=errorMsg(error);
    message.hidden=false;
   }finally{submit.disabled=cancel.disabled=false;}
  });
 });
 document.body.append(dialog);
 dialog.showModal();
}
function refreshProductCatalogPanel(){
 const started630=performance.now();const table=$('#productsTable'),button=$('#toggleArchivedProducts');
 if(!table||!button)return;
 const oldY=window.scrollY,oldHeight=table.getBoundingClientRect().height;
 table.style.minHeight=Math.min(Math.max(oldHeight,260),Math.max(innerHeight*.68,340))+'px';
 table.innerHTML=productTable();
 button.setAttribute('aria-pressed',String(state.ownerCatalogArchivedOnly));
 button.innerHTML=catalogActionIcon(state.ownerCatalogArchivedOnly);const label=state.ownerCatalogArchivedOnly?'Return to active products':'View archived products';button.setAttribute('aria-label',label);button.title=label;const archivedLabel=$('#j332ArchivedLabel');if(archivedLabel)archivedLabel.hidden=!state.ownerCatalogArchivedOnly;
 bindProductActions();observeCatalogPhotos();
 // Catalog updates in place; do not change Windows scroll position.
 recordTiming630('catalog',performance.now()-started630);
}
function removeArchivedProductFromList(product,onSuccess){
 if(!product||!owner()||product.active!==false||product.archive_hidden_at||state.offline)return;
 if(!confirm('Delete "'+product.name+'" from Archived?\n\nIt will disappear from this list. Sales, receipts, and audit records stay preserved.'))return;
 void task(async()=>{
  const {data,error}=await db.rpc('remove_archived_product_from_list',{p_id:product.id});
  if(error)throw error;
  if(!data?.hidden)throw Error('Could not confirm archived removal.');
  state.products=state.products.map(p=>p.id===product.id?{...p,archive_hidden_at:new Date().toISOString()}:p);
  persistApprovedCache();onSuccess?.();refreshProductCatalogPanel();warn('Archived item removed',true);
 });
}
let studioRepairRunning=false,forceRepairProgress='';
// Explicit owner action is not cancelled just because a search input has focus.
function manualRepairAllowed(){return Boolean(owner()&&state.user?.id&&state.page==='products'&&!state.offline&&navigator.onLine&&!document.hidden&&!state.busy&&!state.scanning&&!document.querySelector('dialog[open],.modalcover'));}
// V597: inspect older cached results once on explicit Repair, without unlocking
// or re-segmenting a clean photo. Publish only a separately verified correction.
async function auditCachedWhiteHalo597(url,product,current){
 const uid=state.user?.id,record=photoJournal.get(url),marked=markedForUrl(url);
 const visual=qcReadyPreview(url)||await findPersistedCatalogCutout(url)||inspectedCatalogAsset(product,url)||(catalogSourceLocked(url)?url:'');
 if(!visual||!current())return 'unverified';
 const protectedSource=Boolean(product.image_url_locked||marked?.locked||catalogSourceLocked(url));
 if(record?.edgeAuditVersion===601&&['clean','repaired'].includes(record.edgeAuditStatus))return 'protected';
 try{
  const load=async u=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{credentials:'omit',cache:'no-store',signal:c.signal});if(!r.ok||!/^image\/(png|jpeg|webp|avif)(?:;|$)/i.test(r.headers.get('content-type')||'')||Number(r.headers.get('content-length')||0)>3800000)return null;const b=await r.blob();return b.size&&b.size<=3800000?b:null;}catch{return null}finally{clearTimeout(timer)}};
  const key=photoKey(uid,url+'|unmodified-source-v575');
  let original=await photoDB.original(key).catch(()=>null);
  const raw=basePhotoUrl(url);if(!original&&cutoutProxyHosts.has(new URL(raw).hostname)&&current())original=await load('/api/image-proxy?url='+encodeURIComponent(raw));
  if(!original||!current())return 'unverified';
  const candidate=await load(visual);if(!candidate||!current())return 'unverified';
  const context=packagingContext(product),qa=await compareCatalogCutout(original,candidate,context),issues=await inspectCatalogCandidate(candidate,{allowGrouped:context.grouped});
  if(!current())return 'unverified';
  if(qa.ok&&!issues.length){if(record)await savePhotoRecord(uid,url,{...record,edgeAuditVersion:601,edgeAuditStatus:'clean'},current);return 'clean';}
  // Never change an explicitly locked owner photo. A failed audit remains visible as unresolved.
  if(protectedSource)return 'unverified';
  let fixed=qa.reason==='white-background-halo'?await prepareHaloCorrectedPhoto(original,candidate,context):null;
  if(!fixed&&current()){const rerun=await processUploadedProductPhoto(original,product,current,{manual:true,identity:url+'|edge-audit-v601',contextOverride:context});if(rerun.transparent)fixed=rerun.blob;}
  if(!fixed||!current()||!await validCutoutBlob(fixed)||await photoBlobAlphaKind(fixed)!=='transparent'||(await inspectCatalogCandidate(fixed,{allowGrouped:context.grouped})).length||!(await compareCatalogCutout(original,fixed,context)).ok)return 'unverified';
  if(!current())return 'unverified';
  const stored=await storePersistedCatalogCutout(url,fixed,'transparent',uid);if(!current()||!['cache','indexeddb'].includes(stored))return 'unverified';
  await photoDB.saveFallback(photoKey(uid,url+'|clean-locked'),fixed).catch(()=>{});
  if(!current())return 'unverified';
  await savePhotoRecord(uid,url,{...record,pipeline:566,repairVersion:597,status:'ready',issue:'ok',kind:'transparent',edgeAuditVersion:601,edgeAuditStatus:'repaired',sourceQA:'passed',cleanLock:true,stored,lastForceResult:'cleaned',reason:'V601 full edge and source integrity audit passed',at:Date.now()},current);
  if(current()){rememberCatalogPreview(url,makeCatalogPreview(fixed,'transparent'));if(owner())await saveCloudPreview(db,uid,product.id,url+'|edge-clean-v597',fixed,current);}
  return 'cleaned';
 }catch{return 'unverified'}
}

function bindStudioRepair(){
 const button=$('#j458RepairPhotos'),status=$('#j458RepairStatus');if(!button||!status||!owner())return;
 button.disabled=studioRepairRunning||state.offline;button.innerHTML=uiIcon('refresh')+(studioRepairRunning?' Removing backgrounds…':' Repair unfinished photos');
 if(forceRepairProgress){status.hidden=false;status.textContent=forceRepairProgress;}else if(backgroundPhotoAccount602===state.user?.id){const rows=[...backgroundPhotoRows602.values()].filter(r=>state.products.some(p=>p.id===r.product_id&&p.active!==false&&!p.merged_into));const count=k=>rows.filter(r=>r.status===k).length;status.hidden=false;status.textContent='Cloud candidates · '+count('ready')+' awaiting source review · '+(count('pending')+count('working'))+' queued · '+count('review')+' need review';}
 button.onclick=async()=>{
  if(studioRepairRunning||state.offline||!navigator.onLine)return;
  const uid=state.user?.id,epoch=authRefreshVersion;if(!uid)return;
  const current=()=>state.user?.id===uid&&authRefreshVersion===epoch&&manualRepairAllowed();
  const progress=value=>{forceRepairProgress=value;const s=$('#j458RepairStatus');if(s){s.hidden=false;s.textContent=value;}};
  studioRepairRunning=true;resetPhotoCPUBackoff();button.disabled=true;button.textContent='Repairing photos…';progress('Preparing original photos…');
  let checked=0,cleaned=0,retained=0,total=0,protectedCount=0,blocked=0,missing=0,interrupted=false,edgeAudited=0,edgeCleaned=0,edgeUnverified=0;
  try{
   await hydratePhotoJournal();if(!current()){interrupted=true;return;}
   const waitUntil=Date.now()+25000;
   while((catalogCutoutRunning||mediaWarmBusy)&&current()&&Date.now()<waitUntil)await new Promise(ok=>setTimeout(ok,200));
   if(!current()){interrupted=true;return;}
   if(catalogCutoutRunning||mediaWarmBusy){interrupted=true;progress('Another repair is still active. Run again after it finishes.');return;}
   const products=state.products.filter(p=>p.active!==false&&!p.merged_into);
   missing=products.filter(p=>!selectedApprovedPhoto(p).url).length;
   const sources=photoSources(),urls=[];
   for(const url of sources){
    const product=catalogProductForSource(url);
    if(!product)continue;
    if(markedForUrl(url)?.status==='source-mismatch'||photoMismatch600(product,basePhotoUrl(url))){blocked++;continue;}
    if(!current()){interrupted=true;break;}
    if(product.image_url_locked||markedRepair(product,basePhotoUrl(url))?.locked||catalogSourceLocked(url)){protectedCount++;continue;}
    if(inspectedCatalogAsset(product,url)||qcVerifiedRecord(photoJournal.get(url))){progress('Checking existing photo edges · '+(catalogPhotoName(url)||'Product'));const outcome=await auditCachedWhiteHalo597(url,product,current);if(outcome==='cleaned'){edgeAudited++;edgeCleaned++;}else if(outcome==='clean')edgeAudited++;else if(outcome==='unverified')edgeUnverified++;else protectedCount++;continue;}
    if(requiresOriginalPhoto(basePhotoUrl(url))||product.image_url_locked){blocked++;continue;}
    urls.push(url);
   }
   urls.sort((a,b)=>Number(catalogRepairPriority(b))-Number(catalogRepairPriority(a))||Number(!qcVerifiedRecord(photoJournal.get(b)))-Number(!qcVerifiedRecord(photoJournal.get(a))));total=urls.length;
   for(const url of urls){if(!current()){interrupted=true;break;}
    // A visible-tile repair may already be finishing. Do not skip it and pretend it ran.
    const until=Date.now()+15000;while(cutoutPending.has(url)&&current()&&Date.now()<until)await new Promise(ok=>setTimeout(ok,200));
    if(!current()){interrupted=true;break;}
    if(cutoutPending.has(url)){progress('Waiting for current photo repair — '+checked+' / '+total+' checked');continue;}
    cutoutRetryAt.delete(url);cutoutRetryCount.delete(url);offlineCutoutMisses.delete(url);
    const started=Date.now(),name=catalogPhotoName(url)||'Product';
    const stage=value=>progress((checked+1)+' / '+total+' · '+name+' · '+value);
    stage('Preparing');
    await tryRemoteProductCutout({image_url:url},null,{revalidate:true,force:true,manual:true,stage});if(!current()){interrupted=true;break;}
    const result=photoJournal.get(url);if(!result||result.at<started&&!qcVerifiedRecord(result)){progress('No completed result for '+name+' — remains queued');continue;}checked++;if(result.at>=started&&result.lastForceResult==='cleaned'&&qcVerifiedRecord(result))cleaned++;else if(qcVerifiedRecord(result))retained++;
    progress(checked+' / '+total+' checked · '+cleaned+' cleaned · '+retained+' retained · '+(checked-cleaned-retained)+' need review');
    await new Promise(ok=>setTimeout(ok,100));
   }
  }catch(e){interrupted=true;progress('Repair stopped: '+String(e?.message||'Unexpected repair error').slice(0,120));
  }finally{
   studioRepairRunning=false;const b=$('#j458RepairPhotos');if(b){b.disabled=state.offline;b.innerHTML=uiIcon('refresh')+' Repair unfinished photos';}
   progress((interrupted&&checked===0?'Repair paused before processing · ':'')+cleaned+' cleaned · '+retained+' retained · '+(checked-cleaned-retained)+' need review'+(edgeAudited?' · '+edgeAudited+' edge-checked ('+edgeCleaned+' repaired)':'')+(edgeUnverified?' · '+edgeUnverified+' edge checks unresolved':'')+(protectedCount?' · '+protectedCount+' protected':'')+(blocked?' · '+blocked+' source checks required':'')+(missing?' · '+missing+' missing photos':'')+(checked<total?' · '+(total-checked)+' not processed':'')+(interrupted?' · Paused or interrupted — run again to resume':''));
   pumpCatalogCutouts();scheduleCatalogMediaWarm();
  }
 };
}


const catalogReviewHistoryV578=new Map([["ccc797f2-982e-4ac4-9f06-4cf6319ef28c","Previously marked for repair"],["7d5f2469-0cc7-4b29-85fb-38a0eb940eaf","No replacement in previous audit"],["ccc9ac0c-f0cc-4985-bb9a-eb5d1e6b540a","No replacement in previous audit"],["1136c237-7872-4f73-86dd-b1cd033c13cd","No replacement in previous audit"],["3afbfd93-01ec-425b-a9c4-be59a8ef8658","No replacement in previous audit"],["ca6a8187-ecb8-4138-ab9c-237697aa5071","No replacement in previous audit"],["fdd0498e-d1ee-4ac3-b833-6181cdb1e217","Previously marked for repair"],["1e8a7920-984e-4411-a229-9e23d283c454","Previously marked for repair"],["53975f76-83aa-47cf-9aaa-6d416a0c2c9a","Previously marked for repair"],["a857cdb9-9a07-4ca9-adef-e8666ced16d8","Previously marked for repair"],["9d07034e-6c8c-4af4-bec6-439d325adf86","Previously marked for repair"],["63e00fc9-b9cf-42f7-9e66-ff8f0924831d","No replacement in previous audit"],["604a9b0f-de7b-4506-851a-b5f01622f694","Previously marked for repair"],["a870775e-7b9c-485d-a936-a924eb403d87","No replacement in previous audit"],["5fad954a-d3a0-4d4f-b855-c4ef3019871a","No replacement in previous audit"],["821e3b47-8533-4d88-9c8c-a0e51924791e","No replacement in previous audit"],["78f7908a-720f-4158-a512-4fa084413320","Previously marked for repair"],["0417f69d-60e8-4fb9-a678-abff3a965b74","No replacement in previous audit"],["b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd","Previously marked for repair"],["f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1","Previously marked for repair"],["a35e98b1-3f05-4e42-aca6-2a8fde94c5ec","No replacement in previous audit"],["5c148bd6-854f-4588-ba95-086dfd145c7c","Previously marked for repair"],["16ea123f-94ed-4433-b4b4-f13fd7795353","No replacement in previous audit"],["bbf335a8-1316-48fe-a6c1-b4fc93074a24","No replacement in previous audit"],["76f1defd-172b-46fa-bfed-d9ad48a31ae4","No replacement in previous audit"],["7291e505-2c91-46ed-99d6-5471237c6e0c","Previously marked for repair"],["4705ef35-4b8a-4ebc-9712-0186adf79006","No replacement in previous audit"],["690b7d17-5b79-4fb8-8440-2bb009af1d17","No replacement in previous audit"],["a549ffbf-d586-42e9-895d-1ec26006b266","Previously marked for repair"],["dda97531-4d72-41b8-9750-636a19e5f2c9","Previously marked for repair"],["e06836ae-d7c5-421b-8512-717e92d454db","No replacement in previous audit"],["40398a9b-39e1-4070-b88e-84442bc4e157","Previously marked for repair"],["84209ebc-eba0-4386-bcfe-e2a22fdcb916","No replacement in previous audit"],["7d56cb11-bcaa-4cdc-9fb0-fd1b1baed3dc","No replacement in previous audit"],["33c9e86c-a288-4d90-9d5c-049e106f1c89","Previously marked for repair"],["5371d516-f1ce-4860-91b0-636e542ab135","No replacement in previous audit"],["1c9ca4a5-bb1c-4d63-b0b5-38c034a11271","No replacement in previous audit"],["18e35169-0663-42a3-835d-a305db065069","No replacement in previous audit"],["3bdb888b-5607-40b0-b49e-1a684dc3bcc3","No replacement in previous audit"],["dad6d747-75ac-4e33-80ee-d9d6a8af5c10","No replacement in previous audit"],["b322b564-fedc-4250-8b3e-a7facf4c6383","Previously marked for repair"],["46caaef6-0ba9-4992-a227-b4fa4929c608","Previously marked for repair"],["37bfc101-08f1-47df-ba67-2ed7d5ddf886","No replacement in previous audit"],["93bbc158-2aab-4e29-8f29-081f39e41b8f","Previously marked for repair"],["db93a272-5ce8-4f69-9835-85b847d60878","Previously marked for repair"],["db09e717-27f6-4e8f-817e-a3a0ddb90b8b","Previously marked for repair"],["9aa4321d-f28b-4168-8d90-f703632a94cf","Previously marked for repair"],["7e7c33d4-846a-4f7f-8a14-02109274fd58","Previously marked for repair"],["0dc94676-a523-4900-9c5f-7863824f4327","No replacement in previous audit"],["f0a246a0-df2f-4066-9f1e-76d6649a045f","Previously marked for repair"],["454e3289-a214-42b5-bb1f-93aeeba17fa1","Previously marked for repair"],["b401f5c8-20b3-4c9a-8399-a4373fa9b56d","Previously marked for repair"],["8a6fa6ba-675e-4444-9442-6a1289ffb62a","No replacement in previous audit"],["956cbe3f-bb5f-4a84-b102-226419b89f5a","Previously marked for repair"]]);
function openCatalogVisualReview(){
 if(!owner()||state.page!=='products'||document.querySelector('dialog[open],.modalcover'))return;
 const uid=state.user?.id,epoch=authRefreshVersion;if(!uid)return;
 const current=()=>owner()&&state.user?.id===uid&&authRefreshVersion===epoch;
 const key='jhb-catalog-visual-review-v578:'+uid;
 let marks={};try{marks=JSON.parse(localStorage.getItem(key)||'{}')||{};if(typeof marks!=='object'||Array.isArray(marks))marks={};}catch{}
 const products=state.products.filter(p=>p.active!==false&&!p.merged_into).slice().sort((a,b)=>Number(catalogReviewHistoryV578.has(b.id))-Number(catalogReviewHistoryV578.has(a.id))||String(a.name||'').localeCompare(String(b.name||'')));
 const ids=new Map(products.map((p,i)=>[p.id,i+1]));
 const flags=['Needs attention','Background remains','External label / advertisement','Damaged or incomplete cutout','White packaging erased','Wrong product / size','Blurry / low resolution','Missing photo','Other','Looks good — retain'];
 const node=(tag,value)=>{const n=document.createElement(tag);if(value!=null)n.textContent=value;return n};
 const d=node('dialog');d.id='jhbCatalogReviewV578';d.setAttribute('aria-label','Catalog photo review');d.style.cssText='width:min(1100px,96vw);max-width:96vw;max-height:92dvh;height:min(850px,92dvh);margin:auto;padding:14px;overflow:auto;border:1px solid #9ca3af66;border-radius:16px;background:Canvas;color:CanvasText;color-scheme:light dark;box-sizing:border-box';
 const head=node('div'),title=node('h2','Catalog photo review'),close=node('button','Close');close.type='button';close.onclick=()=>d.close();head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';head.append(title,close);
 const intro=node('p','Actual catalog photos on this device. Mark any problem; your selections do not change products or photos.');intro.style.cssText='font-size:13px;margin:6px 0 12px';
 const tools=node('div');tools.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px';const search=node('input');search.type='search';search.placeholder='Search product or barcode';search.setAttribute('aria-label','Search review photos');search.style.cssText='min-width:140px;flex:1;padding:8px';
 const filter=node('select');filter.setAttribute('aria-label','Filter photo review');for(const [v,t] of [['all','All products'],['history','Previous audit attention'],['marked','Marked for repair'],['unreviewed','Not yet marked'],['good','Looks good']]){const o=node('option',t);o.value=v;filter.append(o);}
 const surface=node('select');surface.setAttribute('aria-label','Photo review background');for(const [v,t] of [['dark','Dark background'],['light','Light background'],['checker','Transparency grid']]){const o=node('option',t);o.value=v;surface.append(o);}
 const original=node('label'),toggle=node('input');toggle.type='checkbox';toggle.checked=true;original.style.cssText='display:flex;gap:6px;align-items:center;font-size:13px';original.append(toggle,document.createTextNode('Compare original'));
 const copy=node('button','Copy marked list'),download=node('button','Export review');copy.type=download.type='button';tools.append(search,filter,surface,original,copy,download);
 const summary=node('p');summary.setAttribute('aria-live','polite');summary.style.cssText='font-size:13px;margin:5px 0 10px';
 const grid=node('div');grid.className='aura-photo-compare-grid';
 const nav=node('div'),prev=node('button','Previous'),next=node('button','Next'),pageText=node('span');prev.type=next.type='button';nav.style.cssText='display:flex;justify-content:center;align-items:center;gap:12px;margin:14px 0';nav.append(prev,pageText,next);const status=node('p');status.setAttribute('role','status');status.style.cssText='font-size:13px';
 const report=node('textarea');report.readOnly=true;report.hidden=true;report.setAttribute('aria-label','Review list to copy');report.style.cssText='width:100%;min-height:100px';
 d.append(head,intro,tools,summary,grid,nav,status,report);document.body.append(d);
 let page=0,generation=0;const limit=16;const objects=new Set();
 const dispose=()=>{for(const u of objects){URL.revokeObjectURL(u);}objects.clear()};
 const chosenFor=p=>selectedApprovedPhoto(p);
 const sourceFor=p=>{const c=chosenFor(p);return c.url||''};
 const markFor=p=>{const m=marks[p.id];return m&&m.source===sourceFor(p)&&flags.includes(m.issue)?m:null};
 const attention=p=>{const m=markFor(p);return m&&m.issue!=='Looks good — retain'};
 const stats=()=>{summary.textContent=products.length+' products · '+products.filter(attention).length+' marked for repair · '+products.filter(p=>markFor(p)?.issue==='Looks good — retain').length+' marked good · '+products.filter(p=>catalogReviewHistoryV578.has(p.id)).length+' previous audit flags';};
 const save=(p,issue,note)=>{if(!current())return;if(issue)marks[p.id]={source:sourceFor(p),issue,note:String(note||'').slice(0,300)};else delete marks[p.id];try{localStorage.setItem(key,JSON.stringify(marks));}catch{status.textContent='Local storage unavailable. Export your marks before closing.';}stats();};
 const data=()=>products.filter(attention).map(p=>({number:ids.get(p.id),productId:p.id,name:p.name,pack:p.pack_size||'',barcode:p.barcode||'',issue:markFor(p).issue,note:markFor(p).note||''}));
 const reportText=()=>data().map(r=>r.number+'. '+r.name+' '+r.pack+' — '+r.issue+(r.note?' — '+r.note:'')+' [ID: '+r.productId+']').join('\n');
 copy.onclick=async()=>{if(!current())return;const value=reportText();if(!value){status.textContent='No repair marks yet.';return;}try{await navigator.clipboard.writeText(value);if(current())status.textContent='Marked list copied. Paste it into ChatGPT.';}catch{if(current()){report.hidden=false;report.value=value;report.focus();report.select();status.textContent='Select and copy the list below.';}}};
 download.onclick=()=>{if(!current())return;const rows=data();if(!rows.length){status.textContent='No repair marks yet.';return;}const u=URL.createObjectURL(new Blob([JSON.stringify({version:578,marked:rows},null,2)],{type:'application/json'}));const a=node('a');a.href=u;a.download='johairah-photo-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);status.textContent='Review export prepared.';};
 const photoBox=(url,label)=>{const wrap=node('div'),img=node('img'),caption=node('small',label);wrap.style.cssText='display:flex;flex-direction:column;gap:3px;min-width:0';const bg=surface.value==='dark'?'#20252d':surface.value==='light'?'#fff':'repeating-conic-gradient(#b6bdc6 0% 25%,#f1f2f4 0% 50%) 50% / 16px 16px';img.style.cssText='display:block;width:100%;height:145px;object-fit:contain;padding:4px;box-sizing:border-box;border-radius:8px;background:'+bg;img.alt=label;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';const missing=()=>{img.removeAttribute('src');img.hidden=true;caption.textContent=label+' · unavailable';};img.onerror=missing;if(url)img.src=url;else missing();wrap.append(img,caption);return {wrap,img,caption};};
 const render=()=>{if(!current()){d.close();return;}generation++;const gen=generation;dispose();grid.replaceChildren();const q=search.value.trim().toLowerCase();const rows=products.filter(p=>(!q||[p.name,p.brand,p.barcode,p.pack_size,p.category].some(v=>String(v||'').toLowerCase().includes(q)))&&(filter.value==='all'||filter.value==='history'&&catalogReviewHistoryV578.has(p.id)||filter.value==='marked'&&attention(p)||filter.value==='unreviewed'&&!markFor(p)||filter.value==='good'&&markFor(p)?.issue==='Looks good — retain'));const pages=Math.max(1,Math.ceil(rows.length/limit));page=Math.min(page,pages-1);pageText.textContent=(page+1)+' / '+pages;prev.disabled=page===0;next.disabled=page+1>=pages;stats();
 for(const p of rows.slice(page*limit,(page+1)*limit)){
  const card=node('article');card.style.cssText='min-width:0;padding:8px;border:1px solid #9ca3af55;border-radius:11px;display:flex;flex-direction:column;gap:6px';const c=chosenFor(p),src=c.url||'',visual=strictCatalogVisual(p,src,c.backup||'',Boolean(c.id));const name=node('strong','#'+ids.get(p.id)+' '+String(p.name||'Product'));name.style.cssText='font-size:13px;overflow-wrap:anywhere';const details=node('small',[p.pack_size,p.barcode].filter(Boolean).join(' · '));details.style.cssText='font-size:11px;overflow-wrap:anywhere';const label=catalogPreviewKinds.get(visual)==='transparent'||isImmutableCatalogAsset(visual)?'Stored cutout':visual?'Current display':'No photo';const photo=photoBox(visual,label);const comparison=node('div');comparison.className='aura-photo-pair';comparison.append(photo.wrap);card.append(name,details,comparison);
  if(catalogReviewHistoryV578.has(p.id)){const h=node('small',catalogReviewHistoryV578.get(p.id));h.style.cssText='font-size:11px';card.append(h);}
  if(toggle.checked){const orig=photoBox(src,'Original source');comparison.append(orig.wrap);}
  if(src&&qcVerifiedRecord(photoJournal.get(src))&&!qcReadyPreview(src)){void findPersistedCatalogCutout(src).then(v=>{if(!v)return;if(v.startsWith('blob:')){if(!current()||!d.open||gen!==generation){URL.revokeObjectURL(v);catalogPreviewKinds.delete(v);return;}objects.add(v);}if(current()&&d.open&&gen===generation&&catalogPreviewKinds.get(v)==='transparent'&&strictCatalogVisual(p,src,c.backup||'',Boolean(c.id))===v){photo.img.hidden=false;photo.img.src=v;photo.caption.textContent='Stored cutout';}}).catch(()=>{});}
  const issue=node('select');issue.style.cssText='width:100%;font-size:12px;min-width:0';issue.setAttribute('aria-label','Review '+p.name);const empty=node('option','Not marked');empty.value='';issue.append(empty);for(const flag of flags){const o=node('option',flag);o.value=flag;issue.append(o);}const note=node('input');note.type='text';note.maxLength=300;note.placeholder='Optional note';note.setAttribute('aria-label','Note for '+p.name);note.style.cssText='width:100%;min-width:0;box-sizing:border-box;font-size:12px';const saved=markFor(p);issue.value=saved?.issue||'';note.value=saved?.note||'';issue.onchange=()=>save(p,issue.value,note.value);note.oninput=()=>{if(!issue.value)issue.value='Needs attention';save(p,issue.value,note.value)};card.append(issue,note);grid.append(card);
 }if(!rows.length)grid.append(node('p','No products match this filter.'));};
 search.oninput=filter.onchange=()=>{page=0;render()};surface.onchange=toggle.onchange=render;prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()};d.addEventListener('close',()=>{generation++;dispose();d.remove();},{once:true});d.showModal();render();
}

function bindProductActions(){
 bindCurrentRack864();
 bindStore860(document.querySelector('.flow-catalog700'),{motion:motionAllowed,manage:id=>{if(owner()){const p=productBy(id);if(p)openEditProductDialog(p)}}});
 bindTheater853(document.querySelector('.flow-catalog700'),motionAllowed);
 bindImmersive750(document.querySelector('.flow-catalog700'),motionAllowed);bindCinematicCatalog800(document.querySelector('.flow-catalog700'),motionAllowed);bindSwipeShowcase810(document.querySelector('.flow-catalog700'));bindShelves840(document.querySelector('.flow-catalog700'));
 document.querySelectorAll('[data-immersive-product750]').forEach(b=>b.onclick=()=>{const p=productBy(b.dataset.immersiveProduct750);if(!owner()||!p||p.active===false||p.merged_into)return;state.lookup=p;state.referenceIndex=null;state.activeProductPhoto=null;state.staffEstimate=null;showPriceDialog(b);});
 bindStudioRepair();
 const visualReview=$('#jhbReviewPhotosV578');if(visualReview&&owner())visualReview.onclick=openCatalogVisualReview;

 document.querySelectorAll('[data-editproduct]').forEach(b=>b.onclick=()=>openEditProductDialog(productBy(b.dataset.editproduct)));
 document.querySelectorAll('[data-archiveproduct]').forEach(b=>b.onclick=()=>void setCatalogProductActive(productBy(b.dataset.archiveproduct),false));
 document.querySelectorAll('[data-restoreproduct]').forEach(b=>b.onclick=()=>void setCatalogProductActive(productBy(b.dataset.restoreproduct),true));
 document.querySelectorAll('[data-deletearchived]').forEach(b=>b.onclick=()=>void removeArchivedProductFromList(productBy(b.dataset.deletearchived)));
 document.querySelectorAll('[data-editmedia]').forEach(b=>b.onclick=()=>openEditProductDialog(productBy(b.dataset.editmedia)));
 document.querySelectorAll('[data-editprice]').forEach(b=>b.onclick=()=>openPriceDialog(productBy(b.dataset.editprice)));
 bindCatalogRails();
}
function bindStaffCatalogMore(){
 mountReviewRail1015();bindCurrentRack864();bindStore860(document.querySelector('.flow-catalog700'),{motion:motionAllowed});bindTheater853(document.querySelector('.flow-catalog700'),motionAllowed);bindCatalogRails();bindImmersive750(document.querySelector('.flow-catalog700'),motionAllowed);bindCinematicCatalog800(document.querySelector('.flow-catalog700'),motionAllowed);bindSwipeShowcase810(document.querySelector('.flow-catalog700'));bindShelves840(document.querySelector('.flow-catalog700'));}

function automaticLookupAI(){const aiHost=$('#advancedProductAI'),uid=state.user?.id,epoch=authRefreshVersion;if(aiHost&&state.page==='lookup'&&parseCatalogIntent(state.search)){aiHost.replaceChildren();return;}if(aiHost&&state.profile)mountAdvancedAI(aiHost,{publishVisual:owner()?(rows,current)=>publishVisualKnowledge(db,uid,rows,()=>current()&&state.user?.id===uid&&authRefreshVersion===epoch&&owner()):null,scope:uid||'',products:state.products,query:state.search,getFile:()=>state.scanPreviewPending?null:state.scanPhotoFile,fallbackSearch:q=>smartSearch(q,bestCatalogDisplay(state.products),5).map((p,i)=>({id:p.id,score:1/(i+1)})),selectProduct:id=>{const p=productBy(id);if(!p||p.active===false||p.merged_into)return;state.search=p.barcode||p.name;state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;render();schedulePublicSearch(state.search,true)}});}
function bind(){bindLivingFeedback892();bindRestock885();bindClosing871();bindLogin854();setReceiptScope(state.user?.id||null);if(state.profile&&['gcash','receipts'].includes(state.page))void primeReceiptOCR();bindDisplayPreference();bindAppearance();bindPremiumAppearance();bindReleaseUpdate();bindPremiumWorkspace();bindSpatialDock();bindJ361Sidebar();syncJ313Menu(state.mobileNavOpen);bindSearchClear650(document);if(state.profile&&state.page==='profile'){const uid=state.user?.id;bindInstall630();bindPush630({db,current:()=>uid===state.user?.id&&Boolean(state.profile),online:()=>!state.offline&&navigator.onLine,owner,count:pendingStaffEstimates});}nativePressFeedback(document.querySelector('.j410-retail'));bindNativePullRefresh(document.querySelector('.j410-retail'),{allowed:()=>Boolean(state.profile&&!state.offline&&navigator.onLine&&!nativeBlocked610()&&!state.mobileNavOpen&&!state.scanPhotoFile&&!state.staffEstimate&&['admin','dashboard','products','catalog','lookup','pricing','inventory','sales','compare','suppliers','transactions'].includes(state.page)&&!document.querySelector('#productform:not([hidden]),#editExistingProduct')&&!document.activeElement?.matches('input,textarea,select,[contenteditable=true]')),refresh:()=>load()});bindEdgeNavigation(document.querySelector(".j410-retail"),{open:()=>state.mobileNavOpen,allowed:()=>mobileSidebar650.matches&&Boolean(state.profile)&&!nativeBlocked610()&&!document.documentElement.hasAttribute("data-native-keyboard"),set:syncJ313Menu});bindRetailValidation(document.querySelector('.j410-retail'));bindProductTouchCalloutGuard(document.querySelector('.j410-retail'));bindStockFilter(document);bindLuxe980();bindAtelier986();bindManagementFilters(document);bindOperationsWorkspace(document);document.querySelectorAll('[data-j360-chart]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-j360-chart]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const out=$('#j360ChartValue');if(out){out.textContent=b.dataset.label;pulse800(out,motionAllowed);const detail=document.querySelector('#luxeSalesEvidence980');if(detail){detail.dataset.luxeDay980=String(b.dataset.label||'').slice(0,10);detail.hidden=state.offline||!/^\d{4}-\d{2}-\d{2}$/.test(detail.dataset.luxeDay980)}}});automaticLookupAI();if(owner()){const uid=state.user?.id;document.querySelectorAll('[data-reconcile-ai]').forEach(button=>button.onclick=async()=>{const a=productBy(button.dataset.reconcileAi),b=productBy(button.dataset.other),out=button.closest('.subtle')?.querySelector('[data-reconcile-result]');if(!a||!b||!out||state.offline)return;const labels=[a,b].map(p=>publicLabel([p.brand,p.name,p.pack_size||'unknown size',p.unit||'unknown unit'].filter(Boolean).join(' ')));if(labels.some(x=>!x)){out.textContent='Labels require review.';return}button.disabled=true;out.textContent='Checking Gemini…';try{const r=await geminiTask(db,uid,{task:'reconcile',labels},()=>button.isConnected&&owner()&&state.user?.id===uid);if(button.isConnected)out.textContent=r?.status==='ok'?'Gemini: '+r.result.decision.replaceAll('_',' ')+' · advisory only':'Gemini: '+(r?.status||'unavailable').replaceAll('_',' ');}finally{if(button.isConnected)button.disabled=false}});document.querySelectorAll('[data-reconcile-merge]').forEach(button=>button.onclick=()=>{const a=productBy(button.dataset.reconcileMerge),b=productBy(button.dataset.other);if(!a||!b||state.offline||state.busy||!confirm('Confirm both records describe the same physical selling package. Keep '+a.name+' ('+a.sku+') and archive '+b.sku+'? Approved price and transaction history stay unchanged.'))return;void task(async()=>{const {error}=await db.rpc('merge_verified_catalog_pair_v260',{p_keep:a.id,p_drop:b.id});if(error)throw error;warn('Verified catalog pair merged',true);await load()})});}if(state.profile){const uid=state.user?.id;mountDeviceCheck(()=>state.user?.id===uid)}if(owner()){const uid=state.user?.id;mountLiveAICheck(body=>geminiTask(db,uid,body,()=>owner()&&state.user?.id===uid),()=>owner()&&state.user?.id===uid)}const backup=$('#encryptedCatalog'),verifyBackup=$('#verifyCatalogBackup');if(backup&&owner()){const uid=state.user?.id,current=()=>state.user?.id===uid&&owner();backup.onclick=()=>openBackupDialog({record:catalogExport(state.products,state.stock),current,notify:warn});verifyBackup.onchange=()=>{const file=verifyBackup.files?.[0];verifyBackup.value='';if(file&&current())openBackupDialog({file,currentCatalog:catalogExport(state.products,state.stock),current,notify:warn})};}const health=$('#geminiConnectionState'),check=$('#geminiCheck');if(health&&check&&owner()){const uid=state.user?.id,current=()=>health.isConnected&&state.user?.id===uid&&owner();const run=async()=>{check.disabled=true;health.textContent='Checking…';const value=await geminiTask(db,uid,{task:'health'},current);if(current()){health.textContent=({ok:'Connected',not_configured:'Not configured',free_provider_not_configured:'Not configured',quota_exhausted:'Free quota reached',local_quota_exhausted:'Local quota reached',provider_cooldown:'Provider cooling down',busy_local_fallback:'Busy · local fallback',credential_or_access_error:'Check API key',model_unavailable:'Model unavailable',membership_required:'Check Supabase membership',no_reliable_result:'Response not verified'})[value?.status]||'Unavailable';check.disabled=false;const badge=$('#j458GeminiBadge');if(badge)badge.textContent=health.textContent;}};check.onclick=()=>void run();health.textContent=state.offline?'Offline · local tools':'Test to verify';if(!state.offline&&navigator.onLine&&!navigator.connection?.saveData){const probeKey='jhb-gemini-probe-v260:'+uid;try{const last=Number(localStorage.getItem(probeKey)||0);if(Date.now()-last>86400000){localStorage.setItem(probeKey,String(Date.now()));void run();}}catch{}}const recent=aiClientMetrics().outcomes?.gemini;if(recent?.status==='ok'&&Date.now()-recent.at<300000)health.textContent='Recent Gemini request succeeded';const badge=$('#j458GeminiBadge');if(badge)badge.textContent=health.textContent;const statusButton=$('#aiStatusCheck'),details=$('#aiStatusDetails');if(statusButton&&details)statusButton.onclick=async()=>{statusButton.disabled=true;const value=await requestAI(db,uid,{task:'status'},current);if(!current())return;details.replaceChildren();const text=document.createElement('small'),m=aiClientMetrics();text.textContent='This device: '+m.success+' successful requests · '+m.fallback+' local fallbacks · '+m.cached+' cached. '+Object.entries(m.outcomes||{}).map(([group,x])=>group+': '+x.status+' ('+new Date(x.at).toLocaleTimeString('en-PH')+')').join(' · ');details.append(text);for(const [feature,x] of Object.entries(m.tasks||{})){const row=document.createElement('div');row.textContent=feature+' · '+x.status+' · '+new Date(x.at).toLocaleTimeString('en-PH');details.append(row)}for(const p of value?.result?.providers||[]){const row=document.createElement('div');row.textContent=p.provider+' · '+p.status+(p.cooling?' · cooldown':'');details.append(row)}if(!value?.result?.providers?.length){const row=document.createElement('small');row.textContent='No provider status available.';details.append(row)}statusButton.disabled=false;};$('#geminiPhotoReset').onclick=()=>{resetPhotoCloudConsent(uid);warn('Photo permission reset. The next unclear scan will ask again.',true);};}const reasoning=$('#localReasoningPreference');if(reasoning&&owner())reasoning.onchange=()=>{if(reasoning.checked&&!confirm('Download and run a free local AI model on this computer when a product search fails? The first download may use hundreds of MB and storage.')){reasoning.checked=false;return;}setLocalReasoning(reasoning.checked);};const exportButton=$('#exportCatalog');if(exportButton)exportButton.onclick=()=>{if(!owner())return;const record=catalogExport(state.products,state.stock);if(!validateCatalogExport(record)){warn('Catalog could not be validated for export.');return;}const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='johairah-catalog-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};document.querySelectorAll('#logout,.logoutbtn,#profileLogout').forEach(logout=>logout.onclick=async()=>{const userId=state.user?.id;if(offlineCheckoutBusy||receiptSyncBusy||stockCountSyncBusy||state.busy)return warn('Synchronization in progress. Try signing out afterward.');if(userId&&state.profile&&(state.cart.length||heldCarts871.list(userId).length)&&!confirm('Signing out discards unpaid carts on this device. Finish or hold them only while staying signed in. Sign out and discard?'))return;if(userId){try{if(offlineSales().length||(await listEstimateDrafts(userId)).length||(owner()&&((await readReceipts(userId)).length||(await listStockCounts(userId)).length))){if(!confirm('Unsynchronized records are still on this device. They will not be erased. Sign in with the same account online to resume. Sign out?'))return;}}catch{if(!confirm('Local queue could not be checked. Sign out anyway?'))return;}}await unsubscribeNative630(db);authRefreshVersion++;forgetOfflineAccount();await db.auth.signOut({scope:'local'}).catch(()=>{});heldCarts871.clear(userId);heldCarts871.clearAll();basketDraft880.clear(userId);clearAccountRecords();if(userId)await clearCatalogSnapshot(userId);state.user=null;state.profile=null;state.cart=[];state.offline=false;render()});// Login is bound before optional visual enhancements by bindLogin854.
document.querySelectorAll('[data-authtab]').forEach(b=>b.onclick=()=>{state.authTab=b.dataset.authtab;state.authMessage='';render()});
 document.querySelectorAll('[data-activate]').forEach(b=>b.onclick=()=>{state.activateType=b.dataset.activate;render()});

$('#signupOwnerForm')?.addEventListener('submit',e=>{e.preventDefault();const x=form(e.currentTarget);task(async()=>{
 if(x.password!==x.confirm_password)throw Error('Passwords do not match.');
 if(x.password.length<10)throw Error('Use a password with at least 10 characters.');
 const {data,error}=await db.auth.signUp({email:x.email.trim(),password:x.password,options:{data:{full_name:x.full_name.trim()},emailRedirectTo:window.location.origin}});
 if(error)throw error;
 if(data?.session){await claimOwner(x.full_name,x.setup_code)}
 else{state.authTab='login';state.authMessage='Account submitted. Check your email for a verification link, then return here and sign in. You will enter the same one-time setup code to activate Owner access.';render()}
 })});
$('#claimOwnerForm')?.addEventListener('submit',e=>{e.preventDefault();const x=form(e.currentTarget);task(()=>claimOwner(x.full_name,x.setup_code))});
 $('#signupStaffForm')?.addEventListener('submit',e=>{e.preventDefault();const x=form(e.currentTarget);task(async()=>{
 if(x.password!==x.confirm_password)throw Error('Passwords do not match.');if(x.password.length<10)throw Error('Password must be at least 10 characters.');
 const code=x.invite_code.trim();const {data:valid,error:checkError}=await db.rpc('check_staff_invite',{p_code:code});
 if(checkError)throw checkError;if(!valid)throw Error('That invitation is expired or already used. Ask the Owner for a fresh code.');
 const {data,error}=await db.auth.signUp({email:x.email.trim(),password:x.password,options:{data:{full_name:x.full_name.trim(),staff_invite_code:code},emailRedirectTo:window.location.origin}});
 if(error)throw new Error(error.message.includes('Database error')?'Staff invitation may already be used. Ask Owner for another code.':error.message);
 if(data?.session){state.authMessage='Your Staff account is ready.';await refreshAuth();}
 else {state.authTab='login';state.authMessage='Account created. Verify the email once, then sign in here with your password. Your Staff role is already assigned—no more codes or forms.';render();}
 })});

 $('#claimStaffForm')?.addEventListener('submit',e=>{e.preventDefault();const x=form(e.currentTarget);task(()=>claimStaff(state.user?.user_metadata?.full_name||state.user?.email?.split('@')[0]||'Staff member',x.invite_code))});document.querySelectorAll('.quick-nav-item,.nav-link').forEach(b=>{b.onpointerenter=()=>warmNavigation623(b.dataset.page);b.onfocus=()=>warmNavigation623(b.dataset.page)});document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{if(state.offline&&!allowedOfflinePage(b.dataset.page,owner()))return warn('This action requires a server connection. Offline lookup, cash sales and owner receipt drafts are available.');const destination=b.dataset.page;if(destination===state.page){if(state.mobileNavOpen)syncJ313Menu(false);if(b.matches('.quick-nav-item,.nav-link')){uiScroll.remember(destination,0);returnToPageTop();}return;}nativeNavigate610(destination)});
document.querySelectorAll('[data-j313-menu]').forEach(b=>b.addEventListener('click',toggleJ313Menu));
 ['#closeMobileMenu','#closeMenuScrim'].forEach(id=>$(id)?.addEventListener('click',()=>{syncJ313Menu(false);$('#j313TopMenu')?.focus({preventScroll:true})}));
 $('#toggleProduct')?.addEventListener('click',()=>{const form=$('#productform');form.hidden=!form.hidden;$('#toggleProduct').setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden){form.scrollIntoView({block:'start',behavior:'instant'});form.querySelector('input')?.focus({preventScroll:true})}});
 $('#toggleArchivedProducts')?.addEventListener('click',()=>{
  state.ownerCatalogArchivedOnly=!state.ownerCatalogArchivedOnly;
  refreshProductCatalogPanel();
 });
bindDraft623($('#addProduct'),'product');bindAutomaticCategory($('#addProduct'));bindBrandAutocomplete($('#addProduct'));
$('#addProduct')?.addEventListener('submit',e=>{e.preventDefault();let f=form(e.currentTarget);const draft={name:f.name,brand:f.brand,pack_size:f.pack_size,barcode:f.barcode,unit:f.unit,selling_price:Number(f.price)};if(barcodePackConflict(draft))return warn('Barcode belongs to a multipack. Check the selling package.');if(possibleExisting(draft,state.products).length&&!confirm('A similar approved product exists. Confirm this is a distinct product before adding.'))return;task(async()=>{let {error}=await db.from('products').insert({name:f.name.trim(),sku:f.sku.trim(),barcode:f.barcode.trim()||null,brand:f.brand.trim()||null,...productCategoryFields(f),unit:f.unit,pack_size:f.pack_size.trim()||null,description:f.description.trim()||null,selling_price:Number(f.price),aliases:f.aliases.split(',').map(s=>s.trim()).filter(Boolean),image_url:f.image_url.trim()||null});if(error)throw error;nativeDrafts623.clear(nativeScope610(),'product');warn('Product added',true);await load()})});
$('#addSupplier')?.addEventListener('submit',e=>{e.preventDefault();let f=form(e.currentTarget);task(async()=>{let{error}=await db.from('suppliers').insert({name:f.name.trim(),phone:f.phone.trim()||null,notes:f.notes.trim()||null});if(error)throw error;warn('Supplier added',true);await load()})});
const receiptForm=$('#addReceipt');
if(receiptForm){
 bindDraft623(receiptForm,'receipt');const upload=receiptForm.elements.receipt,camera=receiptForm.elements.cameraReceipt;
 $('#supplierCamera').onclick=()=>{if(!navigator.mediaDevices?.getUserMedia||!matchMedia('(pointer: fine)').matches||typeof DataTransfer==='undefined')return camera.click();void captureReceipt(receiptForm,camera,photo=>{if(!receiptForm.isConnected)return;try{const dt=new DataTransfer();dt.items.add(new File([photo],'supplier-receipt.jpg',{type:'image/jpeg'}));camera.files=dt.files;camera.dispatchEvent(new Event('change'))}catch{warn('Use the photo upload instead.')}},warn);};
 const fileNotice=$('#receiptFileNotice');
 for(const picker of [upload,camera])picker.onchange=()=>{if(picker.files.length){(picker===camera?upload:camera).value='';supplierReceiptEdits.delete(receiptForm);fileNotice.textContent=picker.files[0].name+' · Auto-adjust';void primeReceiptOCR();}};
 const inv=receiptForm.elements.namedItem('invoice_no'),supplier=receiptForm.elements.namedItem('supplier_id'),duplicateNote=document.createElement('small');duplicateNote.setAttribute('role','status');duplicateNote.className='smart-note';inv.after(duplicateNote);const checkInvoice=()=>{const matches=duplicateInvoices({supplier_id:supplier.value,invoice_no:inv.value},state.purchases);duplicateNote.textContent=matches.length?'Possible duplicate invoice · '+matches.length+' existing record(s)':''};inv.addEventListener('input',checkInvoice);supplier.addEventListener('change',checkInvoice);
 receiptForm.onsubmit=event=>{event.preventDefault();task(()=>createReceipt(receiptForm))};
 void updateReceiptQueue();
}
 bindReceiptPackaging();
$('#addPurchaseItem')?.addEventListener('submit',e=>{
  e.preventDefault();const el=e.currentTarget,f=form(el);
  task(async()=>{
   let packaging_detail={};
   if($('#smartPackagingPanel')?.open||el.dataset.packApplied==='true'){
    const result=packagingPreview(el);
    if(!result.complete||!el.elements.namedItem('confirm_pack')?.checked)
     throw Error('Confirm each packaging multiplier, the receipt price basis, and the actual line amount.');
    if(Number(f.quantity)!==result.units||Math.abs(Number(f.line_cost)-result.lineCost)>.011)
     throw Error('Apply the verified conversion so the sellable quantity and line cost match.');
    packaging_detail={
     outerQty:result.outerQty,outerName:result.breakdown.outerName,
     perOuter:result.perOuter,innerName:result.breakdown.innerName,
     perInner:result.perInner,unitName:result.breakdown.unitName,
     priceBasis:f.price_basis,printedAmount:Number(f.quoted_cost),confirmed:true,
     explanation:result.equation,source:'Owner-verified receipt package'
    };
   }
   const qty=Number(f.quantity),line=Number(f.line_cost);
   if(!Number.isSafeInteger(qty)||qty<1||!Number.isFinite(line)||line<=0)
    throw Error('Verify sellable quantity and total receipt cost.');
   const {error}=await db.from('purchase_items').insert({
    purchase_id:state.selectedPurchase,product_id:f.product_id,quantity:qty,line_cost:line,
    packaging_detail,description:productBy(f.product_id)?.name||''
   });
   if(error)throw error;warn('Verified purchase item saved · stock unchanged until posting',true);await load();
  });
 });
$('#postPurchase')?.addEventListener('click',postPurchaseFromReview);
document.querySelectorAll('[data-purchase]').forEach(b=>b.onclick=()=>{state.selectedPurchase=b.dataset.purchase;render();focusReceiptReview()});
document.querySelectorAll('[data-ocr-suggest]').forEach(button=>button.onclick=()=>{
 const current=state.purchases.find(x=>x.id===state.selectedPurchase);
 if(!current||current.status!=='draft')return;
 const item=receiptSuggestions(current.ocr_text,state.products)[Number(button.dataset.ocrSuggest)];
 const form=document.querySelector('#addPurchaseItem');if(!item||!form)return;
 const selector=form.querySelector('[name=product_id]'),quantity=form.querySelector('[name=quantity]'),cost=form.querySelector('[name=line_cost]');
 if(selector)selector.value=item.productId;
 const interpretation=interpretReceiptLine(item.rawLine);
 const panel=$('#smartPackagingPanel');
 if(panel){
  panel.open=true;
  const outer=form.elements.namedItem('outer_name');
  const quantityInput=form.elements.namedItem('outer_qty');
  const rate=form.elements.namedItem('quoted_cost');
  if(interpretation.outerName&&[...outer.options].some(o=>o.value===interpretation.outerName))
   outer.value=interpretation.outerName;
  if(interpretation.outerQty)quantityInput.value=String(interpretation.outerQty);
  // A receipt printing "10 pieces at ₱200/piece" does NOT prove
  // that "pieces" are individual bottles rather than cases.
  // Only an explicit price basis and line amount can be automatic.
  const source=detectReceiptPrice(item.rawLine,interpretation.outerQty||0,outer.value);
  if(source.amount&&source.basis){
   rate.value=String(source.amount);
   form.elements.namedItem('price_basis').value=source.basis;
  }else rate.value='';
  const check=form.elements.namedItem('confirm_pack');
  if(check)check.checked=false;
  form.dataset.packApplied='false';
  if(quantity)quantity.value='';
  if(cost)cost.value='';
  form.dispatchEvent(new Event('jhb:packaging-infer'));
  warn('Receipt product matched. The assistant is checking packaging evidence.',true);
 }else warn('Choose the exact product and verify the supplier receipt.');
});
document.querySelectorAll('[data-ocr-math]').forEach(button=>button.onclick=()=>{
 const current=state.purchases.find(x=>x.id===state.selectedPurchase);
 if(!current||current.status!=='draft')return;
 const item=receiptArithmeticHints(current.ocr_text)[Number(button.dataset.ocrMath)];
 const form=document.querySelector('#addPurchaseItem');if(!item||!form)return;
 const product=form.querySelector('[name=product_id]'),qty=form.querySelector('[name=quantity]'),cost=form.querySelector('[name=line_cost]');
 if(product)product.value='';
 if(qty)qty.value='';
 if(cost)cost.value='';
 const panel=$('#smartPackagingPanel');
 if(panel){
  panel.open=true;
  form.elements.namedItem('outer_qty').value=String(item.quantity);
  form.elements.namedItem('quoted_cost').value=String(item.unitPrice);
  form.elements.namedItem('per_outer').value='';
  form.elements.namedItem('price_basis').value='outer';
  form.elements.namedItem('confirm_pack').checked=false;
  form.dataset.packApplied='false';
 }
 warn('OCR arithmetic detected, but packaging units are unknown. Confirm how many sellable units are inside.',true);
 product?.focus({preventScroll:true});
});
document.querySelectorAll('[data-review-receipts]').forEach(button=>button.onclick=()=>{
 const draft=state.purchases.find(x=>x.status==='draft');
 if(draft)state.selectedPurchase=draft.id;
 state.page='receipts';render();
});
document.querySelectorAll('[data-cost-receipt]').forEach(button=>button.onclick=()=>{
 if(!owner()||state.offline)return;
 const receipt=state.purchases.find(x=>x.id===button.dataset.costReceipt);
 if(!receipt||receipt.status!=='posted')return;
 state.selectedPurchase=receipt.id;state.page='receipts';render();
});
document.querySelectorAll('[data-deleteitem]').forEach(b=>b.onclick=()=>task(async()=>{let{error}=await db.from('purchase_items').delete().eq('id',b.dataset.deleteitem);if(error)throw error;await load()}));
document.querySelectorAll('[data-openreceipt]').forEach(b=>b.onclick=()=>task(async()=>{let p=state.purchases.find(x=>x.id===b.dataset.openreceipt);if(!p?.receipt_path)return;let{data,error}=await db.storage.from('supplier-receipts').createSignedUrl(p.receipt_path,120);if(error)throw error;window.open(data.signedUrl,'_blank','noopener,noreferrer')}));
/* Product pricing in the Owner catalog is handled by the unified Manage screen.
 Pricing dashboard controls continue to use bindProductActions(). */
document.querySelectorAll('[data-stock]').forEach(b=>b.onclick=()=>openStockAdjustment(b.dataset.stock));
let ownerFilterFrame=0;$('#filterProducts')?.addEventListener('input',e=>{const input=e.currentTarget;state.search=input.value;state.ownerCatalogVisible=24;if(ownerFilterFrame)return;ownerFilterFrame=requestAnimationFrame(()=>{ownerFilterFrame=0;const host=$('#productsTable');if(!input.isConnected||!host)return;host.innerHTML=productTable();bindProductActions();observeCatalogPhotos()})});
 const selectOwnerCategory=category=>{state.ownerCatalogCategory=category;state.ownerCatalogVisible=24;const select=$('#ownerCatalogCategory');if(select)select.value=category;document.querySelectorAll('[data-owner-category]').forEach(b=>{const selected=b.dataset.ownerCategory===category;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))});$('#productsTable').innerHTML=productTable();bindProductActions();observeCatalogPhotos()};$('#ownerCatalogCategory')?.addEventListener('change',e=>selectOwnerCategory(e.target.value));document.querySelectorAll('[data-owner-category]').forEach(b=>b.onclick=()=>selectOwnerCategory(b.dataset.ownerCategory));
 let staffFilterFrame=0;$('#staffCatalogSearch')?.addEventListener('input',e=>{const input=e.currentTarget;state.staffCatalogSearch=input.value;state.staffCatalogVisible=24;schedulePublicSearch(state.staffCatalogSearch);if(staffFilterFrame)return;staffFilterFrame=requestAnimationFrame(()=>{staffFilterFrame=0;const host=$('#staffCatalogResults');if(!input.isConnected||!host)return;host.innerHTML=staffCatalogResults();observeCatalogPhotos();bindStaffCatalogMore()})});
 const selectStaffCategory=category=>{
  state.staffCatalogCategory=category;
  state.staffCatalogVisible=24;
  const picker=$('#staffCategoryPicker');if(picker)picker.value=category;
  document.querySelectorAll('[data-catalog-category]').forEach(b=>{const chosen=b.dataset.catalogCategory===category;b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',String(chosen))});
  const results=$('#staffCatalogResults');
  if(results)results.innerHTML=staffCatalogResults();
  observeCatalogPhotos();bindStaffCatalogMore();
 };
 $('#staffCategoryPicker')?.addEventListener('change',e=>selectStaffCategory(e.target.value));
 document.querySelectorAll('[data-catalog-category]').forEach(b=>b.addEventListener('click',()=>selectStaffCategory(b.dataset.catalogCategory)));
 bindProductActions();bindStaffCatalogMore();bindSmartOperations();
$('#scanInput')?.addEventListener('input',e=>{
 const clear=$('#clearSearch');if(clear)clear.hidden=!e.target.value.length;fallbackQuery='';scanSavedMessage='';const feedback=document.querySelector('[data-scan-feedback]');if(feedback)feedback.hidden=true;
 state.scanPhotoFile=null;state.search=e.target.value;state.ocrText='';state.aiSuggestions=[];state.aiReference=null;
 if(state.page==='lookup'){
  state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;
  updateLookupUI();schedulePublicSearch(state.search);
 }else{const target=$('#lookupMatches');if(target){target.innerHTML=checkoutMatches623();bindDelegatedLookup()}}
});
$('#scanInput')?.addEventListener('keydown',handleScanKey);
$('#lookupSubmit')?.addEventListener('click',findLookup);

$('#cameraScan')?.addEventListener('click',scanCamera);
 $('#retakeScanPhoto')?.addEventListener('click',scanCamera);

 
 document.querySelectorAll('[data-aisearch]').forEach(b=>b.onclick=()=>{state.search=b.dataset.aisearch;state.lookup=null;render();schedulePublicSearch(state.search,true)});
 document.querySelectorAll('[data-similar-product]').forEach(button=>button.onclick=()=>{const p=productBy(button.dataset.similarProduct);if(!p||p.active===false)return;state.search=p.barcode||p.name;state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;render();schedulePublicSearch(state.search,true)});
 document.querySelectorAll('[data-grocery-search]').forEach(button=>button.onclick=()=>{
 state.search=button.dataset.grocerySearch;
 state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;
 render();schedulePublicSearch(state.search,true);
});
 $('#clearSearch')?.addEventListener('click',()=>{clearTimeout(onlineTimer);scanSavedMessage='';externalStatus='';state.externalError='';state.search='';state.aiReference=null;state.lookup=null;state.referenceIndex=null;state.staffEstimate=null;state.ocrText='';state.externalQuery='';state.externalResults=[];state.externalLoading=false;onlineController?.abort();clearScanPhoto();render();$('#scanInput')?.focus()});
$('#clearScanPreview')?.addEventListener('click',()=>{clearScanPhoto();render();if(state.search.trim())schedulePublicSearch(state.search,true)});
 document.querySelectorAll('[data-refund]').forEach(b=>b.onclick=()=>refundDialog(b.dataset.refund));document.querySelectorAll('[data-saledetail]').forEach(b=>b.onclick=()=>saleDetails(b.dataset.saledetail));
 $('#refundCodeForm')?.addEventListener('submit',e=>{e.preventDefault();const f=form(e.currentTarget);task(async()=>{if(f.code!==f.confirm_code)throw Error('Codes do not match.');const {error}=await db.rpc('set_refund_code',{p_code:f.code});if(error)throw error;warn('Owner refund approval code saved.',true);await load()})});
 $('#updateProfileForm')?.addEventListener('submit',e=>{e.preventDefault();const f=form(e.currentTarget);task(async()=>{const {error}=await db.rpc('update_my_profile',{p_full_name:f.full_name,p_bio:f.bio,p_phone:f.phone});if(error)throw error;state.profile={...state.profile,full_name:f.full_name,bio:f.bio,phone:f.phone};render();warn('Profile updated',true)})});
 $('#avatarUpload')?.addEventListener('change',e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;task(async()=>{const cropped=await cropAvatar(file);if(!cropped)return;const path=state.user.id+'/'+crypto.randomUUID()+'.jpg';const {error:uploadError}=await db.storage.from('profile-photos').upload(path,cropped,{upsert:false,contentType:'image/jpeg'});if(uploadError)throw uploadError;const {error}=await db.rpc('update_my_avatar',{p_avatar_path:path});if(error)throw error;state.profile={...state.profile,avatar_path:path};render();warn('Cropped profile photo saved',true)})});
 $('#generateStaffCode')?.addEventListener('click',()=>task(async()=>{const{data,error}=await db.rpc('create_staff_invite');if(error)throw error;state.newStaffCode=data.code;warn('New private Staff invitation generated',true);await load()}));
 $('#copyStaffCode')?.addEventListener('click',()=>task(async()=>{await navigator.clipboard.writeText(state.newStaffCode);warn('Staff invitation code copied',true)}));
 document.querySelectorAll('[data-staffactive]').forEach(b=>b.onclick=()=>task(async()=>{const active=b.dataset.activeto==='true';if(!confirm((active?'Reactivate':'Deactivate')+' this Staff member?'))return;const {error}=await db.rpc('set_staff_status',{p_user_id:b.dataset.staffactive,p_active:active});if(error)throw error;warn('Staff status updated',true);await load()}));
 document.querySelectorAll('[data-revokeinvite]').forEach(b=>b.onclick=()=>task(async()=>{if(!confirm('Revoke this unused invitation?'))return;const{error}=await db.rpc('revoke_staff_invite',{p_invite_id:b.dataset.revokeinvite});if(error)throw error;warn('Invitation revoked',true);await load()}));
bindCart860();bindDelegatedLookup();bindReferenceChoices();bindApprovedPhotoChoices();
bindEstimateForm();bindDiscoveryActions();
const checkout=$('#checkoutForm');if(checkout){const refreshBalance=()=>{const amount=checkout.elements.namedItem('received').value,method=checkout.elements.namedItem('method').value,total=state.cart.reduce((s,x)=>s+Number(productBy(x.id)?.selling_price||0)*x.qty,0),balance=checkoutBalance(total,amount),out=$('#checkoutBalance');if(out)out.textContent=method!=='cash'?'Confirm the GCash payment independently.':!balance?'Enter cash received.':balance.short>0?'Amount short: '+peso(balance.short):'Change: '+peso(balance.change);};checkout.addEventListener('input',refreshBalance);checkout.addEventListener('change',refreshBalance);refreshBalance();}
$('#checkoutForm')?.addEventListener('submit',e=>{
 e.preventDefault();const f=form(e.currentTarget);
 if(!state.cart.length)return;
 const checked=validateCheckoutItems(state.cart,state.products);if(!checked.ok)return warn(checked.error);
 if(f.method==='cash'){const balance=checkoutBalance(checked.total,f.received);if(!balance||balance.short>0)return warn('Enter sufficient cash received before completing the sale.');}
 if(state.offline||!navigator.onLine){void task(()=>queueCashSale(f));return;}
 task(async()=>{
  const items=state.cart.map(x=>({product_id:x.id,quantity:x.qty,expected_price:Number(productBy(x.id)?.selling_price)}));
  const signature=JSON.stringify({items,method:f.method,received:f.received});
  if(onlineCheckoutAttempt.signature!==signature)onlineCheckoutAttempt={signature,id:crypto.randomUUID()};
  if(!confirm('Complete sale for '+peso(state.cart.reduce((s,x)=>s+Number(productBy(x.id)?.selling_price||0)*x.qty,0))+'?'))return;
  const {data,error}=await db.rpc('checkout_sale_v62',{
   p_items:items,p_payment_method:f.method,p_received:Number(f.received),
   p_request_id:onlineCheckoutAttempt.id
  });
  if(error)throw error;
  if(!data?.sale_id)throw Error('Sale confirmation unavailable. Retry the same checkout to recover its result.');
  onlineCheckoutAttempt={signature:'',id:''};
  await finishCart860();state.cart=[];state.search='';cartSerial860++;cartSheet860=false;refreshCart623();
  warn('Sale '+data.transaction_no+(data.already_posted?' recovered':' saved')+' · '+peso(data.total),true);
  await load();
 });
});
 $('#syncQueuedSales')?.addEventListener('click',()=>void syncOfflineSales(true));
 $('#discardQueuedSales')?.addEventListener('click',()=>{
  const uid=state.user?.id;if(!uid||offlineCheckoutBusy)return;
  void withAccountLock('sales:'+uid,()=>{if(state.user?.id!==uid)return;
  const jobs=offlineSales();
  if(!jobs.length||!confirm('Discard the oldest queued offline sale? This does not refund the customer. Confirm it was not paid or has already been handled.'))return;
  jobs.shift();saveOfflineSales(jobs);render();
  }).catch(e=>warn(errorMsg(e)));
 });}
function bindEstimateForm(panel=$('#pricePanel')){const f=panel?.querySelector('#estimateReference');if(!f)return;f.onsubmit=e=>{e.preventDefault();const amount=Number(form(e.currentTarget).amount);if(!Number.isFinite(amount)||amount<=0||amount>200000)return warn('Enter an estimated peso amount.');state.staffEstimate=Math.round(amount*100)/100;panel.innerHTML=priceDetailView();bindEstimateForm(panel);bindPriceTools(panel);warn('Staff estimate set for reference only',true);};}
function syncCartSheetA11y860(root){
 const panel=root.querySelector('#cartPanel860'),close=root.querySelector('#cartClose860');
 const modal=Boolean(cartSheet860&&close?.getClientRects().length);
 if(panel){if(modal){panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true')}else{panel.removeAttribute('role');panel.removeAttribute('aria-modal')}}
 return modal;
}
for(const breakpoint of ['(max-width:820px)','(max-width:1000px)','(max-height:619px)'])matchMedia(breakpoint).addEventListener?.('change',()=>{const root=$('.store-cashier860');if(root&&syncCartSheetA11y860(root)&&!root.querySelector('#cartPanel860')?.contains(document.activeElement))$('#cartClose860')?.focus({preventScroll:true})});
function bindCart860(){
 const root=$('.store-cashier860');if(!root)return;
 bindQueue871();syncRush872();syncCashier877();
 const panel=root.querySelector('#cartPanel860');
 const modal=()=>Boolean(cartSheet860&&root.querySelector('#cartClose860')?.getClientRects().length);
 focusWithinDialog(panel,{enabled:modal});
 const set=open=>{cartSheet860=open;root.dataset.cartOpen860=String(open);$('#cartDock860')?.setAttribute('aria-expanded',String(open));syncCartSheetA11y860(root);if(open)$('#cartClose860')?.focus({preventScroll:true});else $('#cartDock860')?.focus({preventScroll:true})};
 if(syncCartSheetA11y860(root)&&document.activeElement===document.body)$('#cartClose860')?.focus({preventScroll:true});
 $('#cartDock860')?.addEventListener('click',()=>set(!cartSheet860));$('#cartClose860')?.addEventListener('click',()=>set(false));$('#cartScrim860')?.addEventListener('click',()=>set(false));
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal()){e.preventDefault();set(false)}});
}
async function finishCart860(){await boundedCartExit877($('#cartPanel860'),cashierMotion872)}
function bindDelegatedLookup(){bindCurrentRack864();bindPos906();document.querySelectorAll('[data-lookup]').forEach(b=>b.onclick=()=>{const product=productBy(b.dataset.lookup);void enrichApprovedProduct(product);state.lookup=product;state.activeProductPhoto=null;state.referenceIndex=null;state.staffEstimate=null;showPriceDialog(b)});document.querySelectorAll('[data-addcart]').forEach(b=>b.onclick=()=>{const before=state.cart.reduce((s,x)=>s+x.qty,0);cartAdd(b.dataset.addcart);if(state.cart.reduce((s,x)=>s+x.qty,0)>before)cartFlight860(b,document.querySelector('#cartDock860')?.getBoundingClientRect().width?document.querySelector('#cartDock860'):document.querySelector('#cartPanel860'),cashierMotion872)});document.querySelectorAll('[data-cartminus]').forEach(b=>b.onclick=()=>{if(state.busy)return;let x=state.cart.find(i=>i.id===b.dataset.cartminus);if(x){x.qty--;if(!x.qty)state.cart=state.cart.filter(i=>i!==x);if(!refreshCart623())render()}});document.querySelectorAll('[data-cartplus]').forEach(b=>b.onclick=()=>{if(state.busy)return;let x=state.cart.find(i=>i.id===b.dataset.cartplus);if(x&&x.qty<9999)cartAdd(x.id)})}
function handleScanKey(event){
 // IME confirmation is text input, not a scan submission.
 if(event.key!=='Enter'||event.isComposing||event.keyCode===229)return;
 event.preventDefault();
 // Ignore key auto-repeat, not deliberate consecutive scans of the same item.
 if(!event.repeat)findLookup();
}
function findLookup(){
 const q=state.search.trim();
 if(!q)return warn('Type a product name, SKU, or barcode');
 const scanCode=/^[\d\s-]+$/.test(q)?q.replace(/[\s-]/g,''):q;
 if(exactStoreMatches(q).length)return lookupCode(q);
 if(savedBarcodeKey(scanCode))return lookupCode(scanCode);
 const matches=searchProducts();
 if(state.page==='lookup'&&parseCatalogIntent(q)){state.lookup=null;state.activeProductPhoto=null;state.referenceIndex=null;state.staffEstimate=null;updateLookupUI();schedulePublicSearch(q,true);return;}
 if(state.page==='checkout'){
  if(matches.length)warn('Choose the exact product before adding it to the cart.');
  else warn('No approved catalog match. Check the name, SKU or barcode.');
  return;
 }
 state.lookup=matches.length===1?matches[0]:null;
 state.activeProductPhoto=null;state.referenceIndex=null;state.staffEstimate=null;
 updateLookupUI();schedulePublicSearch(q,true);
}
document.addEventListener('error',event=>{
 const element=event.target;
 if(!(element instanceof HTMLImageElement))return;
 if(element.alt==='Profile photo'){element.replaceWith(document.createTextNode((state.profile?.full_name||'J').trim().slice(0,1).toUpperCase()));return}
 if(!element.matches('.item-photo,.public-photo,.discovery-photo'))return;
 // Catalog recovery owns its image lifecycle and retains all identity fields.
 if(element.matches('[data-catalog-photo]'))return;
 const fallback=document.createElement('span');
 fallback.className=element.className+' photo-empty';
 fallback.setAttribute('aria-label','Photo unavailable');
 fallback.innerHTML=uiIcon('products');
 const url=element.dataset.publicUrl;
 const holder=element.closest('[data-reference],[data-public-detail]');
 element.replaceWith(fallback);
 if(url){
  if(brokenReferencePhotos.size>=80)brokenReferencePhotos.delete(brokenReferencePhotos.values().next().value);
  brokenReferencePhotos.add(url);
  const index=holder?Number(holder.dataset.reference??holder.dataset.publicDetail):state.externalResults.findIndex(ref=>(ref.image_url||ref.image_front_small_url)===url);
  if(Number.isInteger(index)&&index>=0){
   const ref=state.externalResults[index];
   const alternate=(Array.isArray(ref?.photo_candidates)?ref.photo_candidates:[])
    .find(candidate=>{
     const photo=safeRetailProductImage(candidate.image_url);
     return photo&&photo!==url&&!brokenReferencePhotos.has(photo);
    });
   if(alternate){
    // Use another verified contributing source immediately, without a new
    // network lookup. If this photo also fails, the next candidate is tried.
    ref.image_url=alternate.image_url;
    ref.image_source=alternate.image_source||ref.image_source;
    ref.image_source_url=alternate.image_source_url||ref.image_source_url;
    const card=document.querySelector('[data-reference="'+index+'"] .public-reference-visual');
    if(card)card.innerHTML=publicPhoto(ref);
    document.querySelectorAll('[data-public-detail="'+index+'"] [data-reference-image]').forEach(stage=>{
     stage.innerHTML=publicPhoto(ref,'hero');
     stage.classList.replace('no-image','has-image');
    });
   }else void hydrateReference(index,url);
  }
 }

},true);
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(state.profile){const uid=state.user?.id;void localPhotoRouteAvailable().then(ok=>{if(state.user?.id===uid)photoLocalRoute=ok});precacheProductImages(state.products,state.productPhotos,db);scheduleOfflinePreparation();}
 });
 // Keep an open workspace stable; use Profile's explicit update action or reopen the app.

}
let interruptedReceipt=null,receiptExpiry;
function discardInterruptedReceipt(){interruptedReceipt=null;clearTimeout(receiptExpiry)}
window.addEventListener('pagehide',discardInterruptedReceipt);
window.addEventListener('offline',()=>{
 if(!state.profile)return;
 void db?.auth.stopAutoRefresh?.();clearTimeout(onlineTimer);onlineController?.abort();
 const wasReceipt=['gcash','receipts'].includes(state.page);
 if(state.page==='receipts'&&owner()&&!state.busy){const el=$('#addReceipt');if(el&&el.elements.supplier_id.value&&el.elements.purchased_on.value){const values=form(el),file=el.elements.cameraReceipt.files[0]||el.elements.receipt.files[0];if(file||values.invoice_no)void (async()=>{try{if(file)checkReceiptSize(file);const uid=state.user.id,id=await supplierDraftId(uid,values,file);await queueReceipt(uid,{id,values:{supplier_id:values.supplier_id,purchased_on:values.purchased_on,invoice_no:values.invoice_no||''},file:file||null});void updateReceiptQueue();}catch{warn('Could not preserve interrupted receipt. Keep the original.');}})();}}
 if(state.page==='gcash'){
  discardInterruptedReceipt();
  const draft=captureUnverifiedDraft($('#gcVerify'));
  if(draft){
   interruptedReceipt={user:state.user.id,draft};
   receiptExpiry=setTimeout(discardInterruptedReceipt,15*60*1000);
  }
 }
 state.offline=true;if(!allowedOfflinePage(state.page,owner()))state.page='lookup';state.externalResults=[];state.externalLoading=false;state.externalError='';state.referenceIndex=null;
 scanSavedMessage='';render();
 if(state.page==='gcash'&&interruptedReceipt?.user===state.user.id){restoreUnverifiedDraft($('#gcashModule'),interruptedReceipt.draft,true);discardInterruptedReceipt();}
 if(wasReceipt)warn(state.page==='gcash'?'Offline · Review and save unverified GCash drafts locally. No payment confirmed.':'Offline. Keep the original receipt and check history before retrying online.');
});
window.addEventListener('online',()=>{
 void db?.auth.startAutoRefresh?.();
 if(state.offline&&state.page==='gcash'&&state.profile){discardInterruptedReceipt();const draft=captureUnverifiedDraft($('#gcVerify'));if(draft)interruptedReceipt={user:state.user.id,draft};}
 offlineCutoutMisses.clear();observeCatalogPhotos();pumpCatalogCutouts();
 if(state.profile&&state.offline)refreshAuth().then(()=>{
  if(!state.offline&&interruptedReceipt){
   const {user,draft}=interruptedReceipt;discardInterruptedReceipt();
   if(state.profile&&state.user?.id===user&&['lookup','gcash'].includes(state.page)){
    state.page='gcash';render();restoreUnverifiedDraft($('#gcashModule'),draft);
   }
  }
  observeCatalogPhotos();pumpCatalogCutouts();void syncOfflineSales();void syncQueuedReceipts();void syncOfflineEstimates();
 }).catch(()=>{});
 else if(state.profile){void syncOfflineSales();void syncQueuedReceipts();void syncOfflineEstimates();}
});
if(!configured)render();else{
 // Do not flash Sign in before a returning user is restored.
 void (async()=>{
  let session=null,fromCache=false;
  try{if(!navigator.onLine&&offlineAccount())session={user:{id:offlineAccount()}};else{const auth=await entryDeadline854(db.auth.getSession(),8000,'Session restoration');session=auth?.data?.session||null;}
   if(session?.user)fromCache=await restoreOfflineCache(session);
  }catch{}
  if(fromCache)render();
  else if(session?.user){
   // The user has a saved sign-in but no recent catalog cache. Keep the
   // static boot screen until the server verifies their active account.
   state.user=session.user;
  }else{render();void refreshSetupState();}
  if(navigator.onLine||!fromCache)void refreshAuth();
 })();
 db.auth.onAuthStateChange((event)=>{
  if(event!=='SIGNED_OUT')return;
  void unsubscribeNative630(null,{localOnly:true});const previous=state.user?.id;authRefreshVersion++;heldCarts871.clear(previous);heldCarts871.clearAll();basketDraft880.clear(previous);clearAccountRecords();state.offline=false;void clearCatalogSnapshot(previous);
  discardInterruptedReceipt();
  onlineController?.abort();clearTimeout(onlineTimer);clearScanPhoto();
  state.user=null;state.profile=null;state.search='';state.lookup=null;state.cart=[];state.externalResults=[];state.externalQuery='';state.offlineReport=null;for(const k of ['products','productPhotos','brandReferences','suppliers','stock','costs','packagingRules','purchases','purchaseItems','sales','saleItems','saleCosts','priceHistory','team','staffInvites','refunds','refundItems','discoveries','discoverySources','discoveryMatches','staffEstimateRecords'])state[k]=[];
  scanSavedMessage='';externalStatus='';render();
 });
 db.channel('approved-product-prices').on('postgres_changes',{event:'*',schema:'public',table:'products'},payload=>{
  handleRealtimeProduct(payload);
 }).subscribe();
 db.channel('owner-staff-estimates-v58').on('postgres_changes',{event:'*',schema:'public',table:'staff_price_estimates'},()=>{
  refreshStaffEstimateQueue();
 }).subscribe();
}

// The Staff approval queue and navigation count are refreshed independently.


if('serviceWorker' in navigator){navigator.serviceWorker.ready.then(()=>{if(state.profile&&!state.offline){precacheProductImages(state.products,state.productPhotos,db);scheduleOfflinePreparation();}}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(state.profile&&!state.offline){precacheProductImages(state.products,state.productPhotos,db);scheduleOfflinePreparation();}});}

setInterval(()=>{if(state.profile&&!state.offline&&navigator.onLine){if(!offlineEngineState.barcode||!offlineEngineState.ocr)scheduleOfflinePreparation();if(!state.busy&&state.page!=='gcash'&&document.visibilityState==='visible'&&!document.querySelector('dialog[open],.modalcover'))precacheProductImages(state.products,state.productPhotos,db)}},60000);
