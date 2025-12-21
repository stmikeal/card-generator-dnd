
var Card = React.createClass({
  render: function() {
    var typeClassIndex = {
      "Волшебник": "cardArcane",
      "Колдун": "cardKoldun",
      "Чародей": "cardSorserer",
      "Следопыт": "cardRanger",
      "Жрец": "cardCleric",
      "Друид": "cardDruid",
      "Паладин": "cardPaladin",
      "Бард": "cardBard",
			"Изобретатель": "cardIng"
    };
    var typeClass = typeClassIndex[this.props.type];
    var bigNameLength = this.props.data.name.length;
    for (var i = 0; i <bigNameLength; i++) {
      if (~['Ж','Ш','Щ','М','ж','ш','щ','м'].indexOf(this.props.data.name[i])) {
        bigNameLength+=0.5;
      }
    } 
    var bigName = bigNameLength > 26 ? true : false;
    var cardClass = 'card ' + typeClass
    var source = this.props.data.source ? '- ' + this.props.data.source.split(' ').map(function(w) {return w[0]} ).join('') : '';
    if (this.props.showBack) {
      cardClass += ' back';
      var lvlNum = this.props.data.level == 'Заговор' ? 0 : this.props.data.level.substr(0,1);
      return (
        <div className={cardClass}>
          <div className='number'>{lvlNum}</div>
          <div className='number2'>{lvlNum}</div>
        </div>
      );
    }
    else return (
      <div className={cardClass}>
        <div className="title"><span className="fs">{this.props.data.name}</span></div>
        <div className="level">{this.props.data.level}, {this.props.data.type}</div>
        <div className="props">
            <div className="prop">
              <div className="propName">Время накладывания</div>
              <div className="propValue">{this.props.data.time}</div>
            </div>
            <div className="prop">
              <div className="propName">Дистанция</div>
              <div className="propValue">{this.props.data.range}</div>
            </div>
            <div className="prop">
              <div className="propName">Компоненты</div>
              <div className="propValue">{this.props.data.components}</div>
            </div>
            <div className="prop">
              <div className="propName">Длительность</div>
              <div className="propValue">{this.props.data.duration}</div>
            </div>
        </div>
        <CardText text={this.props.data.text} highlevel={this.props.data.highlevel} bigName={bigName}/>
        <div className="footer">
          {this.props.type} - {this.props.data.level} {source}
        </div>
      </div>
    );
  }
});

var CardText = React.createClass({
  render: function() {
    var fontSizeClass = 'text';
    var len = this.props.text.length;

    if (this.props.bigName) {
      if (len > 900) {
        if (len > 1000) {
          fontSizeClass += ' small';
        }
        else {
          fontSizeClass += ' preSmall'
        }
      }
    } else {
      // if (len > 1150) {
        if (len > 1250) {
          fontSizeClass += ' small';
        }
        else {
          // fontSizeClass += ' preSmall'
        }
      // }
    }

    // if ((len > 1000 && this.props.bigName) || len > 1250) {
    //     fontSizeClass += ' small';
    // }
    if (this.props.bigName) {
      fontSizeClass += ' bigName';
    }
		
    var cardText = <p>{this.props.text}</p>;
    var higherLevels = "";
    if (this.props.highlevel && this.props.highlevel.length) {
      higherLevels = (<HigherLevels text={this.props.highlevel} />);
    }
    return (
      <div className={fontSizeClass}>
        <div className="level"></div>
        {cardText}
        {higherLevels}
      </div>
    );
  }
});


var HigherLevels = React.createClass({
  render: function() {
    var cardText = (
        <p className="first">{this.props.text}</p>
      );
    return (
      <div className="higherLevels">
        <div className="level">На более высоком уровне</div>
        {cardText}
      </div>
    );
  }
});

var Cards = React.createClass({
  classesCard : {},
  cards : [],
  loadCommentsFromServer: function() {
    $.ajax({
      url: this.props.url,
      dataType: 'text',
      cache: false,
      success: function(data) {
        var text = data.replace(/\r\n/g,' ')
        var arr = JSON.parse(text);
        this.classesCard = arr.classesCard;
        this.cards = arr.cards;
        this.setState({selectedClass: 'Все'});
      }.bind(this),
      error: function(xhr, status, err) {
        console.error(this.props.url, status, err.toString());
      }.bind(this)
    });
  },
  getInitialState: function() {
    return {data: [], selectedClass: 'Все', selectedSource: 'Все', showBacks: false, 
    lvl0: false,
    lvl1: false,
    lvl2: false,
    lvl3: false,
    lvl4: false,
    lvl5: false,
    lvl6: false,
    lvl7: false,
    lvl8: false,
    lvl9: false};
  },
  componentDidMount: function() {
    this.loadCommentsFromServer();
    // setInterval(this.loadCommentsFromServer, this.props.pollInterval);
  },
  handleChange: function(event) {
    this.setState({selectedClass: event.target.value});
  },
  handleChangeSource: function(event) {
    this.setState({selectedSource: event.target.value});
  },
  handleChangeLvl: function(lvl, event) {
    var lvlName = 'lvl'+lvl;
    var obj = {};
    obj[lvlName] = !this.state[lvlName];
	console.log(obj);
    this.setState(obj);
  },
  showBacksChange: function(event) {
    this.setState({showBacks: !this.state.showBacks  });
  },
  render: function() {
    var cardNodes = '';
    var cards = [];
	var classesCard = this.classesCard;
    var selectedSource = this.state.selectedSource;
    if (selectedSource == 'Все') {
      cards = this.cards;
    } else if (selectedSource == 'PHB') {
      cards = this.cards.filter(function(card) {
        return !card.source;
      })
    } else {
      cards = this.cards.filter(function(card) {
        return card.source == selectedSource;
      })
    }
		var freeCheckboxState = false;
		for (var i = 0; i <= 9; i++) {
			var lvlName = 'lvl' + i;
			freeCheckboxState = freeCheckboxState || this.state[lvlName];
		}
		freeCheckboxState = !freeCheckboxState;
		
		var arr = [];
		cards.forEach(function(card) {
			var lvlNum = card.level == 'Заговор' ? 0 : card.level.substr(0,1);
			var lvlName = 'lvl' + lvlNum;
			if (this.state[lvlName] || freeCheckboxState){
				if (this.state.selectedClass == 'Все') {
					arr.push(card)
				} else if (~this.classesCard[this.state.selectedClass].indexOf(card.name)) {
					arr.push(card)
				}
			}
		}, this)

    if (this.state.selectedClass == 'Все') {
      cardNodes = arr.map(function(card) {
        return (
          <Card data={card} type={this.state.selectedClass} showBack={this.state.showBacks}/>
          );
        }, this);
    } else {
      arr.sort(function(self) {
        return function(a,b) {
          return self.classesCard[self.state.selectedClass].indexOf(a.name) - self.classesCard[self.state.selectedClass].indexOf(b.name) ;
        }
      }(this))

      
      if (this.state.showBacks) {
        var tempArr = [];
        while (arr.length) {
          var slice = arr.splice(0,3);
          for (var i = slice.length - 1; i >= 0; i--) {
            tempArr.push(slice[i])
          }
        }
        arr = tempArr;
      }
      cardNodes = arr.map(function(card) {
        return (
          <Card data={card} type={this.state.selectedClass} showBack={this.state.showBacks}/>
          );
        }, this);
    }

    return (
      <header>
      <select value={this.state.selectedClass} onChange={this.handleChange}>
        <option value="Все">Все</option>
        <option value="Бард">Бард</option>
        <option value="Волшебник">Волшебник</option>
        <option value="Друид">Друид</option>
        <option value="Жрец">Жрец</option>
        <option value="Колдун">Колдун</option>
        <option value="Паладин">Паладин</option>
        <option value="Следопыт">Следопыт</option>
        <option value="Чародей">Чародей</option>
				<option value="Изобретатель">Изобретатель</option>
      </select> | 
      <select value={this.state.selectedSource} onChange={this.handleChangeSource}>
        <option value="Все">Все</option>
        <option value="PHB">PHB</option>
        <option value="Elemental Evil">EE</option>
      </select> | 
        <input type="checkbox" 
              checked={this.state.lvl0}
              onChange={(e) => this.handleChangeLvl(0, e)} /> 0 |
        <input type="checkbox" 
              checked={this.state.lvl1}
              onChange={(e) => this.handleChangeLvl(1, e)} /> 1 |
        <input type="checkbox" 
              checked={this.state.lvl2}
              onChange={(e) => this.handleChangeLvl(2, e)} /> 2 |
        <input type="checkbox" 
              checked={this.state.lvl3}
              onChange={(e) => this.handleChangeLvl(3, e)} /> 3 |
        <input type="checkbox" 
              checked={this.state.lvl4}
              onChange={(e) => this.handleChangeLvl(4, e)} /> 4 |
        <input type="checkbox" 
              checked={this.state.lvl5}
              onChange={(e) => this.handleChangeLvl(5, e)} /> 5 |
        <input type="checkbox" 
              checked={this.state.lvl6}
              onChange={(e) => this.handleChangeLvl(6, e)} /> 6 |
        <input type="checkbox" 
              checked={this.state.lvl7}
              onChange={(e) => this.handleChangeLvl(7, e)} /> 7 |
        <input type="checkbox" 
              checked={this.state.lvl8}
              onChange={(e) => this.handleChangeLvl(8, e)} /> 8 |
        <input type="checkbox" 
              checked={this.state.lvl9}
              onChange={(e) => this.handleChangeLvl(9, e)} /> 9 |
        <input type="checkbox" 
            checked={this.state.showBacks}
            onChange={this.showBacksChange} /> Back
        <div className="cards" >
          {cardNodes}
        </div>
      </header>
    );
  }
});


ReactDOM.render(
  <Cards url="api/cards.json" pollInterval={5000} type="Чародей"/>,
  document.getElementById('content')
);