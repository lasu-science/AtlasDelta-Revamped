function LibraryIndex() {
  var root = h('div',{}, h('p',{style:{padding:'80px 24px',textAlign:'center',color:'#8a8fa8'}},'Cargando repositorio…'));

  getAllArticles().then(function(ALL){
    root.innerHTML = '';
    var activeCategory = 'todos';
    var activeType = 'todos';
    var searchText = '';
    var grid = h('div',{className:'research-grid',id:'research-grid'});
    var resultCount = h('span',{className:'research-count'});
    var categorySelect = h('select',{className:'research-select',onChange:function(e){activeCategory=e.target.value;render();}},
      h('option',{value:'todos'},'Todas las áreas'),
      Object.keys(CATEGORY_META).map(function(k){return h('option',{value:k},CATEGORY_META[k].label);})
    );
    var typeButtons = h('div',{className:'research-type-tabs'});

    function documentType(article) {
      var value = (article.documentType || article.type || '').toLowerCase();
      if (value.indexOf('dossier')>=0) return 'dossiers';
      if (value.indexOf('report')>=0 || value.indexOf('informe')>=0) return 'reportes';
      if (value.indexOf('paper')>=0) return 'papers';
      return 'articulos';
    }
    var typeMeta = [
      {key:'todos',label:'Todos'},
      {key:'papers',label:'Papers'},
      {key:'dossiers',label:'Dossiers'},
      {key:'reportes',label:'Reportes'},
      {key:'articulos',label:'Artículos'}
    ];
    typeMeta.forEach(function(type){
      typeButtons.appendChild(h('button',{className:'research-type-tab'+(type.key===activeType?' active':''),onClick:function(){activeType=type.key;render();}},type.label));
    });

    function matches(article) {
      var text = (article.title+' '+article.summary+' '+(article.sections||[]).map(function(s){return s.title+' '+(s.keywords||[]).join(' ')+' '+s.body;}).join(' ')).toLowerCase();
      return (activeCategory==='todos'||article.category===activeCategory)
        && (activeType==='todos'||documentType(article)===activeType)
        && (!searchText||text.indexOf(searchText)>=0);
    }

    function render() {
      Array.prototype.forEach.call(typeButtons.children,function(button,i){
        button.classList.toggle('active',typeMeta[i].key===activeType);
      });
      var items=ALL.filter(matches);
      grid.innerHTML='';
      resultCount.textContent=items.length+' documento'+(items.length===1?'':'s');
      if (!items.length) {
        grid.appendChild(h('div',{className:'research-empty'},
          h('div',{className:'research-empty-mark'},'∅'),
          h('h3',{},'No encontramos documentos'),
          h('p',{},'Probá otra búsqueda o limpiá los filtros para explorar la biblioteca.')
        ));
        return;
      }
      items.forEach(function(article){
        var meta=CATEGORY_META[article.category]||{label:article.category||'Investigación',tone:'primary'};
        var type=documentType(article);
        var typeLabel=type==='papers'?'Paper':type==='dossiers'?'Dossier':type==='reportes'?'Reporte':'Artículo';
        var level=(LEVEL_META[article.level]||{}).label||'General';
        grid.appendChild(h('a',{className:'research-card',href:'article.html?slug='+encodeURIComponent(article.slug)},
          h('div',{className:'research-card-accent'}),
          h('div',{className:'research-card-body'},
            h('div',{className:'research-card-meta'},
              h('span',{className:'research-type'},typeLabel),
              h('span',{className:'research-year'},article.year||'AtlasDelta')
            ),
            h('h3',{},article.title),
            h('p',{className:'research-summary'},article.summary),
            h('div',{className:'research-card-footer'},
              h('span',{className:'research-area'},meta.label),
              h('span',{className:'research-level'},level+' · '+(article.readingMinutes||10)+' min')
            )
          )
        ));
      });
    }

    var container=h('div',{className:'research-library'},
      h('section',{className:'research-hero'},
        h('div',{className:'research-kicker'},'BIBLIOTECA · ONCOLOGÍA'),
        h('div',{className:'research-hero-grid'},
          h('div',{},
            h('h1',{},'Investigación contra el cáncer'),
            h('p',{className:'research-lead'},'Papers, dossiers, reportes e informes organizados para explorar mecanismos, tratamientos y evidencia clínica.')
          ),
          h('div',{className:'research-stat'},
            h('strong',{},String(ALL.length).padStart(2,'0')),
            h('span',{},'documentos registrados')
          )
        )
      ),
      h('section',{className:'research-toolbar'},
        h('div',{className:'research-search'},
          h('span',{className:'research-search-icon','aria-hidden':'true'},'⌕'),
          h('input',{type:'search',placeholder:'Buscar por tratamiento, tumor, ensayo o mecanismo...',onInput:function(e){searchText=e.target.value.trim().toLowerCase();render();}})
        ),
        h('div',{className:'research-toolbar-row'},
          typeButtons,
          h('div',{className:'research-select-wrap'},
            h('span',{},'ÁREA'),
            categorySelect
          )
        )
      ),
      h('section',{className:'research-results'},
        h('div',{className:'research-results-head'},
          h('h2',{},'Documentación científica'),
          resultCount
        ),
        grid
      )
    );
    root.appendChild(container);
    render();
  }).catch(function(err){
    root.innerHTML = '';
    root.appendChild(h('p',{style:{padding:'80px 24px',textAlign:'center',color:'#ef4444'}},'No se pudo cargar el repositorio: '+(err.message||err)));
  });

  return root;
}

bootPage('library', LibraryIndex);