  var typeClassMap = {
    "Все" : "Default", 
    "Бард" : "Bard", 
    "Варвар" : "Barbarian", 
    "Воин" : "Fighter", 
    "Волшебник" : "Wizard", 
    "Друид" : "Druid", 
    "Жрец" : "Cleric", 
    "Изобретатель" : "Artificer", 
    "Колдун" : "Warlock", 
    "Монах" : "Monk", 
    "Паладин" : "Paladin", 
    "Плут" : "Rogue", 
    "Следопыт" : "Ranger", 
    "Чародей" : "Sorcerer"};

var Card = React.createClass({
  render: function() {
    var typeClass = typeClassMap[this.props.selectedClass];
    var cardClass = "card card" + typeClass
    var titleClass = "title"
    var titleIco = (this.props.type == "Заклинание") ? <img className="titleIco" src="pics/action_type/spell.png"/> : <img className="titleIco" src="pics/action_type/skill.png"/>
    var subClass = (this.props.data.specific != undefined && this.props.type != "Заклинание") ? " - " + this.props.data.specific : "";
    if (this.props.showBack) {
      cardClass += " back";
      var lvlNum = this.props.data.level == "Заговор" ? 0 : this.props.data.level.substr(0,1);
      return (
        <div className={cardClass}>
          <div className='number'>{lvlNum}</div>
          <div className='number2'>{lvlNum}</div>
        </div>
      );
    }
    else return (
      <div className={cardClass}>
        <div className={titleClass}>{titleIco}{this.props.data.name}</div>
        <Description time={this.props.data.time} type={this.props.type} specific={this.props.data.specific} range={this.props.data.range} duration={this.props.data.duration} price={this.props.data.price}/>
        <CardText text={this.props.data.text} highlevel={this.props.data.highlevel}/>
        <div className="footer">
          {this.props.selectedClass} - {this.props.data.level} {subClass}
        </div>
      </div>
    );
  }
});

var Description = React.createClass({
  render: function() {
    var timeIndex = {
      "Д":"pics/action_type/main.png",
      "Б":"pics/action_type/second.png",
      "Р":"pics/action_type/reaction.png"
    };
    var timePath = timeIndex[this.props.time];
    var action = ""
    var range = ""
    var duration = ""
    var price = ""
    var durationIco = ""
    var prefix = "К. "
    if (this.props.price != undefined) {
      price = <div className="descriptionText">{this.props.price}</div>
    }
    if (this.props.duration != undefined) {
      duration = <div className="descriptionText">{this.props.duration}</div>
      if (this.props.duration.startsWith(prefix)) {
        durationIco = <img className="descriptionIco" src={"pics/action_type/concentration.png"}/>
        duration = <div className="descriptionText">{this.props.duration.substr(prefix.length)}</div>
      }
    }
    if (timePath != undefined) {
      action = <img className="descriptionIco" src={timePath}/>
    } else if (this.props.time != undefined) {
      action = <div className="descriptionText">{this.props.time}</div>
    }
    var magicType = (<div></div>)
    if (this.props.range && this.props.range.length) {
      range = <div className="descriptionText">{this.props.range}</div>
    }
    if (this.props.type == "Заклинание" && this.props.specific && this.props.specific.length) {
      var typePath = "pics/magic_type/" + this.props.specific + ".png"
      magicType = <img className="descriptionIco" src={typePath}/>
    }
    return (
      <div className="descriptionSection">
        {action}
        {magicType}
        {durationIco}
        {range}
        {price}
        {duration}
      </div>
    );
  }
});

var CardText = React.createClass({
  render: function() {
    var fontSizeClass = 'text';
    var cardText = <p>{this.props.text}</p>;
    var higherLevels = "";
    if (this.props.highlevel && this.props.highlevel.length) {
      higherLevels = <HigherLevels text={this.props.highlevel}/>;
    }
    return (
      <div className={fontSizeClass}>
        {cardText}
        {higherLevels}
      </div>
    );
  }
});


var HigherLevels = React.createClass({
  render: function() {
    return (
      <div className="higherLevels">
        {this.props.text}
      </div>
    );
  }
});

var Cards = React.createClass({
  /* Global fields for handling */
  cards : [],

  /* Initial functions */
  getInitialState: function() {
    return {
      selectedClass: 'Все', 
      selectedSubClass: 'Общий', 
      showBacks: false,
      skill: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, false])),
      spell: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, false]))};
  },

  loadCommentsFromServer: function() {
    $.ajax({
      url: this.props.url,
      dataType: 'text',
      cache: false,
      success: function(data) {
        var text = data.replace(/\r\n/g,' ')
        var arr = JSON.parse(text);
        this.cards = arr.cards;
        this.setState(this.getInitialState());
      }.bind(this),
      error: function(xhr, status, err) {
        console.error(this.props.url, status, err.toString());
      }.bind(this)
    });
  },
  componentDidMount: function() {
    this.loadCommentsFromServer();
  },

  /* Control change handle functions */
  handleChange: function(event) {
    this.setState({selectedClass: event.target.value, selectedSubClass: 'Общий'});
  },
  handleSubChange: function(event) {
    this.setState({selectedSubClass: event.target.value});
  },
  handleChangeSpell: function(lvl, event) {
    this.setState(prevState => ({
      spell: {
        ...prevState.spell,
        [lvl]: !prevState.spell[lvl]
      }
    }))
  },
  handleChangeSkill: function(lvl, event) {
    this.setState(prevState => ({
      skill: {
        ...prevState.skill,
        [lvl]: !prevState.skill[lvl]
      }
    }))
  },
  handleChangeCommon: function(event) {
    this.setState({common: !this.state.common});
  },
  showBacksChange: function(event) {
    this.setState({showBacks: !this.state.showBacks});
  },

  /* Render function */
  render: function() {
    // If no checkbox selected should show everything
		var freeCheckboxState = [...Object.values(this.state.spell), ...Object.values(this.state.skill)].filter(x => x).length == 0;

    var arr = this.cards.filter((card) => 
      this.state.spell[card.level] && card.type == "Заклинание"
    || this.state.skill[card.level] && card.type == "Умение"
    || freeCheckboxState
    ).filter((card) =>
      this.state.selectedClass == "Все" || card.classes != undefined && card.classes.includes(this.state.selectedClass) && (this.state.selectedSubClass == "Общий" || card.specific == undefined || card.specific == this.state.selectedSubClass)
    );

    var cardNodes = arr.map(card => (
      <Card data={card} type={card.type} selectedClass={this.state.selectedClass} showBack={this.state.showBacks}/>
    ));

    var option = Object.keys(typeClassMap).map(key => (
      <option value={key}>{key}</option>
    ));

    var spellCheckbox = Object.keys(this.state.spell).map(key => (
      <label><input type="checkbox" checked={this.state.spell[key]} onChange={(e) => this.handleChangeSpell(key, e)}/> {key}</label>
    ));
    
    var skillCheckbox = Object.keys(this.state.skill).map(key => (
      <label><input type="checkbox" checked={this.state.skill[key]} onChange={(e) => this.handleChangeSkill(key, e)}/> {key}</label>
    ));
    var subClass = "";
    if (this.state.selectedClass != "Все") {
      var textOption = this.cards
        .filter(card => card.classes != undefined && card.classes.includes(this.state.selectedClass))
        .filter(card => card.specific != undefined)
        .map(card => card.specific);
      textOption = textOption.filter((item, index) => textOption.indexOf(item) === index);
      var subClassOption = textOption.map(specific => (<option value={specific}>{specific}</option>));
      subClass = <select value={this.state.selectedSubClass} onChange={this.handleSubChange}>
        <option value="Общий">Общий</option>
        {subClassOption}
      </select>;
    }

    var cardsClass = "cards";
    if (this.state.showBacks) {
      cardsClass += " back";
    }

    return (
      <header>
      <div className="optionHeader">
      <select value={this.state.selectedClass} onChange={this.handleChange}>
        {option}
      </select>
      {subClass}
        <table><tbody>
          <tr><td> Заклинания: </td><td> {spellCheckbox} </td></tr>
          <tr><td> Умения: </td><td> {skillCheckbox} </td></tr>
        </tbody></table>
        <input type="checkbox" checked={this.state.showBacks} onChange={this.showBacksChange} /> Рубашка
        </div>
        <div className={cardsClass} >
          {cardNodes}
        </div>
      </header>
    );
  }
});


ReactDOM.render(
  <Cards url="api/cards.json" pollInterval={5000}/>,
  document.getElementById('content')
);