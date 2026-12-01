const ts=Date.now();
module.exports=(admin)=>({
 products:{p1:{name:'Imli Candy',price:30,oldPrice:40,isActive:true,categoryId:'c1',categoryName:'Imli',bestSeller:true,inStock:true,displayOrder:2,images:[]},
  p2:{name:'Cham Cham',price:30,isActive:true,categoryId:'c2',categoryName:'Cham cham',newArrival:true,featured:true,nameGu:'ચમચમ'},
  p3:{name:'Dry Fruit Mix',price:250,oldPrice:300,isActive:true,categoryId:'c3',categoryName:'Dry fruits',inStock:false},
  p4:{name:'Titaura',price:20,isActive:true,categoryId:'c1',categoryName:'Imli'}},
 categories:{c1:{name:'Imli',isActive:true,sortOrder:10,icon:'fa-tag'},c2:{name:'Cham cham',isActive:true,sortOrder:20},c3:{name:'Dry fruits',isActive:true,sortOrder:30,imageUrl:'https://i.ibb.co/x.png'}},
 banners:{b1:{title:'Khattu Kharu',subtitle:'Fresh',cta:'Shop',isActive:true,sortOrder:10,bg:'linear-gradient(#222,#555)'},b2:{title:'Dry Fruits',isActive:true,sortOrder:20,bg:'linear-gradient(#050,#0a0)',textPos:'bottom-right'}},
 reviews:{r1:{status:'approved',rating:5,text:'Very tasty',userName:'Asha'}},
 orders:{SS1:{status:'pending',total:120,createdAt:{__ts:ts},items:[{id:'p1',name:'Imli Candy',qty:3}],customerName:'A B'},SS2:{status:'delivered',total:300,createdAt:{__ts:ts-86400000},items:[{id:'p2',name:'Cham Cham',qty:2}]}},
 users:{u1:{name:'Rita Shah',role:'customer',status:'active',createdAt:{__ts:ts}},adm:{name:'Admin',role:'admin',status:'active'}},
 siteSettings:{}, presence:{}
});
