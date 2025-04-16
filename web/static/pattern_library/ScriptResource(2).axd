function ElementContainerClick(controlName) {
    var ctr = $get(controlName);
    if (ctr != null)
        ctr.focus();
    else
        alert("Cannot focus control because it was not found.");
}

var currentFocusContainer = null;
var currentFocusControl = null;
var initialCss = null;

function OnFocusQuestion(containerName, controlName) {
    currentFocusContainer = $get(containerName);
    currentFocusControl = $get(controlName);
    initialCss = currentFocusContainer.className;
    currentFocusContainer.className = initialCss + " selected";
}

function OnBlurQuestion(containerName, controlName) {
    currentFocusContainer = $get(containerName);
    currentFocusControl = $get(controlName);
    currentFocusContainer.className = initialCss;
    currentFocusControl = null;
    initialCss = null;
}


/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Control = function(element) {
    Rez.Survey.Control.initializeBase(this, [element]);
};

Rez.Survey.Control.prototype = {
    logIndent: function() {
        var indent = (typeof(window._logIndent) == "undefined") ? 0 : window._logIndent;
        window._logIndent = indent + 1;
    },
    logUnindent: function() {
        var indent = (typeof(window._logIndent) == "undefined") ? 0 : window._logIndent;
        window._logIndent = Math.max(0, indent - 1);
    },

    log: function(message) {
        /// <summary>This will send a message to the log window if it exists.</summary>
        /// <param name="message" type="String">The message to be sent.</param>
        var indent = (typeof(window._logIndent) == "undefined") ? 0 : window._logIndent;
        for (var i = 0; i < indent; i++) {
            message = "    " + message;
        }
        if (window._logger) {
            window._logger.log(message);
        } else if (typeof console != "undefined" && typeof console.log === "function") {
            console.log(message);
        }
    },

    initialize: function() {
        Rez.Survey.Control.callBaseMethod(this, "initialize");
    },

    load: function() {

    },

    dispose: function() {
        Rez.Survey.Control.callBaseMethod(this, "dispose");
    }
};

Rez.Survey.Control.registerClass("Rez.Survey.Control", Sys.UI.Control);

/// <reference name="MicrosoftAjax.js"/>
/// <reference path="Rez.Survey.Control.js"/>
/// <reference path="Rez.Survey.Container.js"/>
/// <reference path="Rez.Survey.Survey.js"/>
/// <reference path="../StudentAid/Rezolve.SchoolSelector/common/jquery.js" />
Type.registerNamespace("Rez.Survey");

Rez.Survey.Element = function(element) {
    /// <summary>
    /// The 'Rez.Survey.Element' class is the basis for all
    /// Visible Survey Elements.
    /// </summary>

    this._surveyElement = null; // a reference to the host survey.
    this._parentElement = null; // a reference to the parent element

    Rez.Survey.Element.initializeBase(this, [element]);

    // this collection holds a list variable names that trigger the display rules.
    this._ruleVariableDependencies = new Array();

    this._displayRuleDelegate = null;
    this._validationRuleDelegate = null;

    this._isInError = null;

    this._triggers = null;
    this._triggerVariableDependencies = new Array();

    this.displayTrackingEnabled = false;
    this.displayTrackingCode = null;

    this.userCommands = null;

};

Rez.Survey.Element.prototype = {
    
    //#region Properties
    
    /****************************************************
    * properties are, usually, set when the object is   *
    * created. This even happens before the initialize  *
    * function is called.                               *
    ****************************************************/
    get_ValidationRuleDelegate: function() {
        /// <returns type="Function" />
        return this._validationRuleDelegate;
    },
    set_ValidationRuleDelegate: function(value) {
        /// <param name="value" type="Function">The function delegate to be assigned.</param>
        this._validationRuleDelegate = value;
    },

    get_DisplayRuleDelegate: function() {
        /// <returns type="Function" />
        return this._displayRuleDelegate;
    },
    set_DisplayRuleDelegate: function(value) {
        /// <param name="value" type="Function">The function delegate to be assigned.</param>
        this._displayRuleDelegate = value;
    },

    get_ruleVariableDependencies: function() {
        /// <returns type="Array" />
        return this._ruleVariableDependencies;
    },
    set_ruleVariableDependencies: function(value) {
        /// <param name="value" type="Array">A list of variable names or variable controls.</param>
        this._ruleVariableDependencies = value;
    },

    get_triggers: function() {
        /// <returns type="Array" />
        return this._triggers;
    },
    set_triggers: function(value) {
        /// <param name="value" type="Array">A list of trigger names or trigger delegates.</param>
        this._triggers = value;
    },

    get_triggerVariableDependencies: function() {
        /// <returns type="Array" />
        return this._triggerVariableDependencies;
    },
    set_triggerVariableDependencies: function(value) {
        /// <param name="value" type="Array">A list of variable names or variable controls.</param>
        this._triggerVariableDependencies = value;
    },

    get_parentElement: function() {
        /// <returns type="Rez.Survey.Container" />
        return this._parentElement;
    },
    set_parentElement: function(value) {
        /// <param name="value" type="Rez.Survey.Container">The parent container element object.</param>
        this._parentElement = value;
        if (this != value) {
            this._parentElement.addChildElement(this);
        }
    },

    get_displayTrackingEnabled: function() {
        return this.displayTrackingEnabled;
    },
    set_displayTrackingEnabled: function (value) {
        this.displayTrackingEnabled = value;
    },

    get_displayTrackingCode: function () {
        return this.displayTrackingCode;
    },
    set_displayTrackingCode: function (value) {
        this.displayTrackingCode = value;
    },
    
    get_userCommands: function() {
        return this.userCommands;
    },
    set_userCommands: function (value) {
        this.userCommands = value;
    },

    /************* Read Only *************/

    get_survey: function() {
        /// <returns type="Rez.Survey.Survey">a reference to the parent survey element.</returns>
        if (this._surveyElement == null) {
            if (Object.getType(this) === Rez.Survey.Survey) {
                this._surveyElement = this;
            } else {
                this._surveyElement = this.get_parentElement().get_survey();
            }
        }
        return this._surveyElement;
    },

    //#endregion
    
    /****************************************************
    *                    Functions                      *
    *                                                   *
    ****************************************************/

    initialize: function() {
        Rez.Survey.Element.callBaseMethod(this, "initialize");
    },

    load: function () {
        Rez.Survey.Element.callBaseMethod(this, "load");
        var i;
        // add event handlers for all the rule triggers
        for (i = 0; i < this._ruleVariableDependencies.length; i++) {
            this._ruleVariableDependencies[i] = window.$find(this._ruleVariableDependencies[i]);
            this._ruleVariableDependencies[i].add_changed(Function.createDelegate(this, this.evaluateDisplayRules));
        }
        // find all questions that required by this element's triggers.
        if (this._triggerVariableDependencies != null) {
            for (i = 0; i < this._triggerVariableDependencies.length; i++) {
                this._triggerVariableDependencies[i] = window.$find(this._triggerVariableDependencies[i]);
                this._triggerVariableDependencies[i].add_changed(Function.createDelegate(this, this.runTriggers));
            }
        }
        this.evaluateUserCommandDisplayRules();
        // TODO : implement display tracking for element.
    },

    dispose: function() {
        Rez.Survey.Element.callBaseMethod(this, "dispose");
    },

    evaluateDisplayRules: function () {
        this.get_survey().updateUI();
        var o = $(this.get_element());
        if (this._displayRuleDelegate()) {
            if (o.hasClass("hidden")) {
                o.removeClass("hidden");
                o.trigger("showing");
                
                this.processDisplayTracking();
            }
            this.evaluateUserCommandDisplayRules();
            return true;
        } else {
            if (!o.hasClass("hidden")) {
                o.addClass("hidden");
                o.trigger("hiding");
            }
            return false;
        }
    },
    
    evaluateUserCommandDisplayRules: function () {
        var items = [];
        var source = this.get_userCommands();
        for (var i = 0; i < source.length; i++) {
            if (source[i].displayRule()) {
                items.push(source[i]);
            }
        }
        if (items.length > 0) {
            this.buildUserCommands(items);
        }
        else {
            this.removeUserCommands();
        }
    },
    removeUserCommands: function () {
        var o = $(this.get_element());
        var cmdLayer = $(".Title > .UserCommands", o);
        cmdLayer.remove();
    },
    buildUserCommands: function (visibleUserCommands) {
        var $this = this;
        var o = $(this.get_element());
        var middle = o.children(".middle");
        var title = middle.children(".Title");
        var cmdLayer = title.children(".UserCommands");
        if (cmdLayer.length == 0) {
            cmdLayer = $("<div class=\"UserCommands\"/>").css({ "float": "right" });
            title.prepend(cmdLayer);
        }
        cmdLayer.empty();
        var menu = $("<div class=\"UserCommand-Menu\"/>").css({ position: "absolute", top: 0, left: 0, display: "none", "z-index": 1000, "background-color": "white", "margin": 5, "border": "solid 1px black" });
        cmdLayer.append(menu);
        var icon = $("<a class=\"UserCommand-Icon\" href=\"#\">...</a>").css({ fontSize: 12, border: "solid 1px black" }).click(function (e) {
            e.preventDefault();
            
            $(window).on("click.usercommands",function () {
                menu.hide();
                $(this).off(".usercommands");
            });
            menu.css({ top: e.pageY, left: e.pageX });
            menu.show();
            return false;
        });
        cmdLayer.append(icon);

        
        for (var i = 0; i < visibleUserCommands.length; i++) {
            var $command = visibleUserCommands[i];
            var handler = Function.createDelegate($command, function (e) {
                e.preventDefault();
                this.action();
                menu.hide();
                return false;
            });
            menu.append($("<a href=\"#\">" + visibleUserCommands[i].text + "</a>").css({ "display": "block", "font-size":"12px", padding: "3px 6px" }).click(handler));
        }
    },

    processDisplayTracking: function() {
        var o = $(this.get_element());
        if (!o.hasClass("hidden")) {
            if (this.get_displayTrackingEnabled()) {
                this.get_survey().RaiseTrack(this, "displayed", this.get_displayTrackingCode());
            }
        }
    },

    moveToError: function() {
        /// <returns type="Boolean" />
        if (this._isInError) {
            this.get_element().scrollIntoView();
            return true;
        } else {
            return false;
        }
    },

    evaluateValidationRules: function() {
        /// <returns type="Boolean" />
        this.get_survey().updateUI();
        if (this.evaluateDisplayRules()) {
            var errors = this._validationRuleDelegate();
            if (errors.length > 0) {
                var errorDiv = $(".middle > .Error", $(this.get_element()));
                errorDiv.html("");
                $.each(errors, function (index, val) { errorDiv.append("<p>" + val + "</p>"); });
                if ($("select:visible", $(this.get_element())).parent('.markerBorderColor').length <= 0) {
                    $("select:visible", $(this.get_element())).wrap("<div class='markerBorderColor'></div>")
                }
                if ($("input:visible", $(this.get_element())).parent('.markerBorderColor').length <= 0) {
                    $("input:visible", $(this.get_element())).wrap("<div class='markerBorderColor'></div>")
                }
               
                this.addCssClass("inerror");
                switch ($(this.get_element()).css("position").toLowerCase()) {
                    case "relative":
                    case "absolute":
                        break;
                    default:
                        $(".middle", $(this.get_element())).css("position", "relative");
                        break;
                }
                this._isInError = true;
                return false;
            } else {
                this.removeCssClass("inerror");
                if ($(".markerBorderColor > select:visible", $(this.get_element())).parent('.markerBorderColor').length > 0) {
                    $(".markerBorderColor select:visible", $(this.get_element())).unwrap();
                }
                if ($(".markerBorderColor > input:visible", $(this.get_element())).parent('.markerBorderColor').length > 0) {
                    $(".markerBorderColor > input:visible", $(this.get_element())).unwrap();
                }
                this._isInError = false;
                return true;
            }
        } else {
            return true;
        }
    },

    runTriggers: function(sender, args) {
        //try {
        this._triggers(this, args);
        //        } catch (ex) {
        //            debugger;
        //            alert("Error executing triggers.\n\n" + ex);
        //        }
    },

    /****************************************************
    *                      Events                       *
    *                                                   *
    ****************************************************/

    add_change: function(handler) {
        /// <summary>Adds a event handler for the change event.</summary>
        /// <param name="handler" type="Function">The handler to add to the event.</param>
        this.get_events().addHandler("change", handler);
    },
    remove_change: function(handler) {
        /// <summary>Removes a event handler for the change event.</summary>
        /// <param name="handler" type="Function">The handler to remove from the event.</param>
        this.get_events().removeHandler("change", handler);
    },
    _raise_change: function(sender, e) {
        var handler = this.get_events().getHandler("change");
        if (handler) {
            handler(this, e);
        }
        this.evaluateValidationRules(e);
    }
};

Rez.Survey.Element.descriptor = {
    properties: [
        { name: "DisplayRuleDelegate", type: Function },
        { name: "ValidationRuleDelegate", type: Function },
        { name: "ruleVariableDependencies", type: Array },
        { name: "triggerVariableDependencies", type: Array },
        { name: "surveyElement", type: Rez.Survey.Survey },
        { name: "parentElement", type: Rez.Survey.Container }
    ],
    events: [
        { name: "change" }
    ]
};

Rez.Survey.Element.registerClass("Rez.Survey.Element", Rez.Survey.Control);




/// <reference name="MicrosoftAjax.js"/>
/// <reference path="Rez.Survey.Control.js"/>
/// <reference path="Rez.Survey.Element.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Container = function(element) {

    Rez.Survey.Container.initializeBase(this, [element]);

    this._children = new Array();
};

Rez.Survey.Container.prototype = {
    initialize: function() {
        Rez.Survey.Container.callBaseMethod(this, "initialize");
    },

    load: function() {
        Rez.Survey.Container.callBaseMethod(this, "load");
        Array.forEach(this.get_children(), function(child) {
            child.load();
        }, this);
    },

    dispose: function() {
        Rez.Survey.Container.callBaseMethod(this, "dispose");
    },

    processDisplayTracking: function() {
        var o = $(this.get_element());
        if (!o.hasClass("hidden")) {
            if (!Rez.Survey.Survey.isInstanceOfType(this)) {
                if (this.get_displayTrackingEnabled()) {
                    this.get_survey().RaiseTrack(this, "displayed", this.get_displayTrackingCode());
                }
            }
            Array.forEach(this.get_children(), function(child) {
                child.processDisplayTracking();
            });
        }
    },

    evaluateValidationRules: function() {
        var result = true;
        if (!Rez.Survey.Container.callBaseMethod(this, "evaluateValidationRules")) {
            result = false;
        }
        Array.forEach(this.get_children(), function(child) {
            if (child.evaluateDisplayRules() && !child.evaluateValidationRules()) {
                result = false;
            }
        }, this);
        return result;
    },

    get_children: function() {
        return this._children;
    },
    set_children: function(value) {
        this._children = value;
    },

    getElementByName: function(name) {
        if (this.get_id() == name) {
            return this;
        }
        var item = null;
        var i;
        for (i = 0; i < this._children.length; i++) {
            if (this._children[i].get_id() == name) {
                item = this._children[i];
                break;
            }
        }
        if (item == null) {
            for (i = 0; i < this._children.length; i++) {
                if (Rez.Survey.Container.isInstanceOfType(this._children[i])) {
                    item = this._children[i].getElementByName(name);
                    if (item != null) {
                        break;
                    }
                }
            }
        }
        return item;
    },

    childValueChanged: function(sender, args) {
        this.get_survey()._isDirty = true;
        if (this.get_survey()._hasValidateExecuted) {
            this.evaluateValidationRules();
            this._raise_change(this, args);
        }
    },

    addChildElement: function(element) {
        Array.add(this._children, element);
        if (element.add_change != null) {
            element.add_change(Function.createDelegate(this, this.childValueChanged));
        }
    },

    moveToError: function() {
        if (Rez.Survey.Container.callBaseMethod(this, "moveToError")) {
            return true;
        } else {
            for (var i = 0; i < this._children.length; i++) {
                if (this._children[i].moveToError()) {
                    return true;
                }
            }
            return false;
        }
    }
};

Rez.Survey.Container.descriptor = {
    properties: [{ name: "children", type: Array }]
};

Rez.Survey.Container.registerClass("Rez.Survey.Container", Rez.Survey.Element);

if (typeof(Sys) !== "undefined") {
    Sys.Application.notifyScriptLoaded();
}

/// <reference name="MicrosoftAjax.js"/>
/// <reference path="Rez.Survey.Field.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Question = function (element) {
    Rez.Survey.Question.initializeBase(this, [element]);

    this._fields = new Array();
    this._isCustom = false; // this is needed because there is no visible control to give focus to (at least that we know about at this point)
    this._isMaskedInput = false;
    this._help = null;
    this._customControl = null;

    this._hadFocus = false;
    this._delayed_blur_timer = null;
    this._isHidden = false;

    this._customInitializeScript = null;
    this._variableNames = null;

    this._inputFilter = null;
    this._initialValue = null;

    //this._lookupItems = null;
    this._lookupItemsDelegate = null;
    this._lookupFilterDelegates = null;
    this._lookupFilterVariableDependencies = null;

}

Rez.Survey.Question.prototype = {

    initialize: function () {
        /// <summary>
        /// The initialize method is part of the ASP.NET AJAX 
        /// component load process.  Code that must executed first should 
        /// be in this method.
        /// </summary>
        Rez.Survey.Question.callBaseMethod(this, "initialize");
        // handle click event on the top level question DIV.
        $addHandler(this.get_element(), "click", Function.createDelegate(this, this.focus));
        // find all variables that trigger answer reload.
        if (this._variableNames != null && jQuery.isArray(this._variableNames)) {
            for (i = 0; i < this._variableNames.length; i++) {
                this._variableNames[i].control = $find(this._variableNames[i].name);
                this._variableNames[i].control.add_UIElement(this);
                this._variableNames[i].control.add_changed(Function.createDelegate(this, this._variableChangedHandler));
            }
        }
    },

    KeyDownHandler: function (e) {
        // this is the value of the control before the data is changed by the key stroke.
        // the value is stored to be used during the key up handler.
        this._initialValue = $(e.target).val();
    },

    KeyUpHandler: function (e) {
        var newVal = $(e.target).val();
        if (!this.get_inputFilter().test(newVal)) {
            if (this._initialValue != null) {
                $(e.target).val(this._initialValue);
            }
        }
    },

    load: function () {
        Rez.Survey.Question.callBaseMethod(this, "load");
        if (this.get_lookupFilterVariableDependencies() != null) {
            // this question appears to be a ddl or radio list.
            for (var i = 0; i < this.get_lookupFilterVariableDependencies().length; i++) {
                this.get_lookupFilterVariableDependencies()[i] = $find(this.get_lookupFilterVariableDependencies()[i]);
                this.get_lookupFilterVariableDependencies()[i].add_changed(Function.createDelegate(this, this.filterLookupItems));
            }
        }
        if (this.get_isCustom() && this.get_customControl() != null) {
            // custom controls need to be setup and loaded to perform correctly.
            this.get_customControl().configure(this);
            this.get_customControl().load();
        } else {
            if (this.get_inputFilter() != null) {
                var field = this.get_fields()[0];
                // use jQuery to handle keyup and down events
                jQuery(field.get_element())
                .keydown(Function.createDelegate(this, this.KeyDownHandler))
                .keyup(Function.createDelegate(this, this.KeyUpHandler));
            }
        }
        try {
            if (this._customInitializeScript != null) {
                // some controls have custom script to complete initialization.
                this._customInitializeScript();
            }
        } catch (msg) { }
    },

    dispose: function () {
        Rez.Survey.Question.callBaseMethod(this, "dispose");
    },

    filterLookupItems: function (sender, args) {
        // make a copy of the source items;
        var originalArray = this.get_lookupItems();
        if ((typeof (originalArray) == 'object' && (originalArray instanceof Array)) == false) {
            originalArray = [
                { Value: null, Name: "" }
            ];
            //alert("A system error was encountered loading a list's options.");
            //return;
        }
        var copy = Array.clone(originalArray);
        // run the copy of the items through each filter
        for (var i = 0; i < this.get_lookupFilterDelegates().length; i++) {
            var func = this.get_lookupFilterDelegates()[i];
            func(copy);
        }
        // update the UI with the new options.
        var lookupControl = $(this.get_fields()[0].get_element());
        var v = lookupControl.val();
        // clear all items
        lookupControl.html("");
        for (var i = 0; i < copy.length; i++) {
            $("<option value=\"" + copy[i].Value + "\">" + copy[i].Name + "</option>").appendTo(lookupControl);
        }
        lookupControl.val(v);
        if (lookupControl.val() != v) {
            lookupControl.attr("selectedIndex", 0);
            var args = new Rez.Survey.VariableChangedEventArgs(this, v, lookupControl.val(), args);
            this._raise_change(this, args);
        }
        $(this.get_element()).trigger("showing");
    },

    get_inputFilter: function () {
        return this._inputFilter;
    },
    set_inputFilter: function (value) {
        this._inputFilter = value;
    },

    get_variableNames: function () {
        return this._variableNames;
    },
    set_variableNames: function (value) {
        this._variableNames = value;
    },

    get_customInitializeScript: function () {
        return this._customInitializeScript;
    },
    set_customInitializeScript: function (value) {
        this._customInitializeScript = value;
    },

    get_isHidden: function () {
        return this._isHidden;
    },
    set_isHidden: function (value) {
        this._isHidden = value;
    },

    get_fields: function () {
        return this._fields;
    },
    set_fields: function (value) {
        // clear all the child fields.
        while (this._field.length > 0) {
            this._removeField(this._field[0]);
        }
        // ensure the array is on the correct format.
        if (typeof (value) == "object") {
            for (var i = 0; i < value.length; i++) {
                this._addField(value[i]);
            }
            //this._fields = value;
        }
        this.get_survey().updateUI();
        this.raisePropertyChanged("Fields");
    },

    _addField: function (field) {
        /// <summary>adds a field object to the Question object.</summary>
        /// <param name="value" type="Rez.Survey.Field">The child field object to be reference.</param>
        field.set_parent(this);
        field.add_change(Function.createDelegate(this, this._raise_change));
        field.add_focus(Function.createDelegate(this, this.focus));
        field.add_blur(Function.createDelegate(this, this.blur));
        Array.add(this._fields, field);
        field.load();
    },
    containsField: function (field) {
        for (var i = 0; i < this._fields.length; i++) {
            if (field == this._fields[i]) {
                return true;
            }
        }
        return false;
    },
    _raise_change: function (sender, args) {
        /// <summary>Handle field change events.</summary>
        /// <param name="sender" type="Rez.Survey.Control">The object which triggered this event.</param>
        /// <param name="args" type="Rez.Survey.VariableChangedEventArgs">The arguments containing value change information.</param>
        this.log("Rez.Survey.Question[\"" + this.get_id() + "\"]._raise_change()");
        for (i = 0; i < this.get_variableNames().length; i++) {
            if (this.get_variableNames()[i].control.get_variableId() == args.get_fieldId()) {
                var c = this.get_variableNames()[i];
                if (typeof c.index === "number") {
                    c.control.set_value(args.get_newValue(), c.index, args);
                } else {
                    c.control.set_data(args.get_newValue(), args);
                }
            }
        }
        Rez.Survey.Question.callBaseMethod(this, "_raise_change", new Array(sender, args));

    },
    addField: function (field) {
        this._addField(field);
        this.raisePropertyChanged("fields");
    },
    _removeField: function (field) {
        field.unload();
        field.set_parent(null);
        $clearHandlers(field);
        Array.remove(field);
    },
    removeField: function (field) {
        this._removeField(field);
        this.raisePropertyChanged("Fields");
    },

    get_customControl: function () {
        return this._customControl;
    },
    set_customControl: function (value) {
        this._customControl = value;
        this.raisePropertyChanged("customControl");
    },

    get_lookupItems: function () {
        return this.get_lookupItemsDelegate()();
    },

    get_lookupItemsDelegate: function () {
        return this._lookupItemsDelegate;
    },
    set_lookupItemsDelegate: function (value) {
        this._lookupItemsDelegate = value;
    },

    get_lookupFilterDelegates: function () {
        return this._lookupFilterDelegate;
    },
    set_lookupFilterDelegates: function (value) {
        this._lookupFilterDelegate = value;
    },

    get_lookupFilterVariableDependencies: function () {
        return this._lookupFilterVariableDependencies;
    },
    set_lookupFilterVariableDependencies: function (value) {
        this._lookupFilterVariableDependencies = value;
    },

    get_isMaskedInput: function () {
        return this._isMaskedInput;
    },
    set_isMaskedInput: function (value) {
        this._isMaskedInput = value;
    },

    add_focus: function (handler) {
        /// <summary>Adds a event handler for the focus event.</summary>
        /// <param name="handler" type="Function">The handler to add to the event.</param>
        this.get_events().addHandler("focus", handler);
    },
    remove_focus: function (handler) {
        /// <summary>Removes a event handler for the focus event.</summary>
        /// <param name="handler" type="Function">The handler to remove from the event.</param>
        this.get_events().removeHandler("focus", handler);
    },
    _raise_focus: function (sender, args) {
        try {
            this.logIndent();
            this.log("Rez.Survey.Question[\"" + this.get_id() + "\"]._raise_focus()");
            this.log("-this._hadFocus = " + this._hadFocus.toString());
            this.log("-this is the current question = " + (this != this.get_survey().get_currentQuestion()).toString())
            if (this._hadFocus) {
                if (this._delayed_blur_timer != null) {
                    window.clearTimeout(this._delayed_blur_timer);
                }
                this.log("-had focus");
                this.get_survey().refreshUI(true);
                return false;
            }
            // TODO : need to allow cancel of focus.
            if (this != this.get_survey().get_currentQuestion()) {
                Sys.UI.DomElement.addCssClass(this.get_element(), "selected");
                this.get_survey().setQuestionFocus(this);
            }
            this.log("-getting focus");
            this._hadFocus = true;
            var handler = this.get_events().getHandler("focus");
            if (handler) {
                handler(this, Sys.EventArgs.Empty);
            }
            return true; // return true if the question did not have focus and it was successfully given focus.
        }
        finally {
            this.logUnindent();
        }
    },

    add_blur: function (handler) {
        /// <summary>Adds a event handler for the blur event.</summary>
        /// <param name="handler" type="Function">The handler to add to the event.</param>
        this.get_events().addHandler("blur", handler);
    },
    remove_blur: function (handler) {
        /// <summary>Removes a event handler for the blur event.</summary>
        /// <param name="handler" type="Function">The handler to remove from the event.</param>
        this.get_events().removeHandler("blur", handler);
    },
    _raise_delayed_blur: function () {
        this.log("Rez.Survey.Question[\"" + this.get_id() + "\"]._raise_delayed_blur()");
        this._delayed_blur_timer = null;
        // TODO : need to allow cancel of blur.
        if (Sys.UI.DomElement.containsCssClass(this.get_element(), "selected")) {
            Sys.UI.DomElement.removeCssClass(this.get_element(), "selected");
        }
        this.get_survey().reformatStyles();
        if (this.get_survey().get_currentQuestion() == this) {
            this.get_survey().setQuestionFocus(null);
        }
        var handler = this.get_events().getHandler("blur");
        if (handler) {
            handler(this, Sys.EventArgs.Empty);
        }
        this._hadFocus = false;
        this.evaluateValidationRules();
    },
    _raise_blur: function () {
        this.log("Rez.Survey.Question[\"" + this.get_id() + "\"]._raise_blur()");
        this._delayed_blur_timer = window.setTimeout(Function.createDelegate(this, this._raise_delayed_blur), 50);
    },

    // functions
    focus: function (sender, args) {
        this.log("Rez.Survey.Question[\"" + this.get_id() + "\"].focus()");
        this.log("-this.containsField(sender) = " + this.containsField(sender).toString());
        if (this._raise_focus(sender, args)) {
            if (!(this.get_isCustom() || this.get_isMaskedInput())) {
                // make the first control focused.
                if (this.containsField(sender) == false) {
                    this._fields[0].focus(true);
                }
            }
        }
    },

    blur: function () {
        this.log("Rez.Survey.Question[\"" + this.get_id() + "\"].blur()");
        if (this._delayed_blur_timer != null) {
            window.clearTimeout(this._delayed_blur_timer);
            this._delayed_blur_timer = null;
        }
        if (!this.get_survey().__helpScrolling) {
            this._raise_blur();
        }
    },

    get_value: function () {
        this.log("Rez.Survey.Question[\"" + this.get_id() + "\"].get_value()");
        // TDOD : handle custom control types.
        // For now assume there is only one child control and it has a value property
        //return this._fields[0].get_value();
        var index = (typeof this.get_variableNames()[0].index === "number") ? this.get_variableNames()[0].index : 0;
        return this._variableNames[0].control.get_value(index);
    },
    set_value: function (value, args) {
        this.log("Rez.Survey.Question.set_value() called [" + this.get_id() + "]");
        var args2 = new Rez.Survey.VariableChangedEventArgs(this, this.get_value(), value, args);
        var index = (typeof this.get_variableNames()[0].index === "number") ? this.get_variableNames()[0].index : 0;
        this._variableNames[0].control.set_value(value, index, args);
    },
    _variableChangedHandler: function (sender, args) {
        this.log("Rez.Survey.Question[\"" + this.get_id() + "\"]._variableChangedHandler()");
        if (!args.DetectLoop(this)) {
            // find a matching field id
            Array.forEach(this.get_fields(), function (field, index, fields) {
                if (field.get_FieldId() == this.get_variable().get_variableId()) {
                    if (typeof field.get_FieldIndex() === "number") {
                        field.set_value(this.get_variable().get_value(field.get_FieldIndex()), args);
                    } else {
                        field.set_value(this.get_variable().get_data(), args);
                    }
                }
            }, args);
        }
    },

    get_isCustom: function () {
        return this._isCustom;
    },
    set_isCustom: function (value) {
        this._isCustom = value;
    },
    evaluateDisplayRules: function () {
        if (this._isHidden) {
            return false;
        }
        return Rez.Survey.Question.callBaseMethod(this, "evaluateDisplayRules");
    },
    evaluateValidationRules: function (args) {
        //debugger;
        if (this._isHidden) {
            return true;
        }
        var currentQuestion = (args == null) ? false : args.get_question() == this;
        if (this.get_isCustom()) {
            var ctr = this.get_customControl();
            if (ctr != null && !currentQuestion) {
                if (ctr.isValid) {
                    var v = ctr.isValid();
                    if (v.isValid == false) {
                        this.addCssClass("inerror");
                        this._isInError = true;
                        $(".Error", this.get_element()).html(v.message);
                        return false;
                    } else {
                        this.removeCssClass("inerror");
                        this._isInError = false;
                        return true;
                    }
                }
            }
            // this check is required becasue the "date" question type should act like a normal 
            // question and execute the validations when the value is changes but all other
            // question types should wait until they loose focus before executing the validation
            if (Object.getTypeName(ctr) != "Rez.Survey.Extenders.Date" && this.get_survey().get_currentQuestion() == this) {
                return true;
            }
        }
        return Rez.Survey.Question.callBaseMethod(this, "evaluateValidationRules");
    },

    get_help: function () {
        return this._help;
    },
    set_help: function (value) {
        this._help = value;
    }

}


// JSON object that describes all properties, events, and methods of this component that should
// be addressable through the Sys.TypeDescriptor methods, and addressable via xml-script.
Rez.Survey.Question.descriptor = {
    properties: [
                    { name: "fields", type: Array },
                    { name: "value", type: String },
                    { name: "hasFocus", type: Boolean },
                    { name: "help", type: Object },
                    { name: "isCustom", type: Boolean },
                    { name: "customInitializeScript", type: Function }
                ],
    events: [
                    { name: "focus" },
                    { name: "blur" }
                ]
}

Rez.Survey.Question.registerClass("Rez.Survey.Question", Rez.Survey.Element);

// Since this script is not loaded by System.Web.Handlers.ScriptResourceHandler
// invoke Sys.Application.notifyScriptLoaded to notify ScriptManager 
// that this is the end of the script.
if (typeof (Sys) !== 'undefined') {
    Sys.Application.notifyScriptLoaded();
}


/// <reference name="MicrosoftAjax.js"/>
/// <reference path="Rez.Survey.Question"/>
/// <reference path="Rez.Survey.VariableChangedEventArgs.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Field = function (element) {
    this._fieldId = -1;
    this._fieldIndex = null;
    this._parentQuestion;
    this._isCheckbox = false; // checkbox fields require different logic for getting and setting values

    Rez.Survey.Field.initializeBase(this, [element]);
}

Rez.Survey.Field.prototype = {

    initialize: function () {
        var ele = this.get_element();
        this._isCheckbox = (ele.tagName.toLowerCase() == "input" && ele.type.toLowerCase() == "checkbox");
        Rez.Survey.Field.callBaseMethod(this, "initialize");
        if (ele.tagName.toLowerCase() == "table") {
            return; // this is a radio button list
        }
        $addHandler(ele, "focus", Function.createDelegate(this, this.focus));
        $addHandler(ele, "blur", Function.createDelegate(this, this.blur));
        $addHandler(ele, ((this._isCheckbox) ? "click" : "change"), Function.createDelegate(this, this.OnChange));
    },

    OnChange: function (e) {
        this.log("Rez.Survey.Field[\"" + this.get_id() + "\"].OnChange()");
        this.focus(e);
        // this is the user actually changing the field value.
        this._raise_change(this, new Rez.Survey.VariableChangedEventArgs(this, null, this.get_value(), null));
    },

    unload: function () {
        debugger;
    },

    dispose: function () {
        Rez.Survey.Field.callBaseMethod(this, "dispose");
    },

    get_value: function () {
        var ele = this.get_element();
        if (this._isCheckbox) {
            return ele.checked.toString().toLowerCase();
        }
        else {
            return ele.value;
        }
    },

    set_value: function (value, args) {
        if (args != null && args.DetectLoop(this)) {
            return; // do nothing.  this started the event
            //throw "The field value can not be set when the change event was raised by the same Rez.Survey.Field object.";
        }
        // only run if the input data is different than the existing value.
        var previousVal = this.get_value();
        if (previousVal != value) {
            var ele = this.get_element();
            if (this._isCheckbox) {
                return ele.checked = (value.toLowerCase() == "true");
            }
            else {
                ele.value = (value == null) ? "" : value;
            }
            args2 = new Rez.Survey.VariableChangedEventArgs(this, previousVal, value, args);
            this.raisePropertyChanged("value");
            this._raise_change(this, args2);
        }
    },
    get_FieldId: function () {
        return this._fieldId;
    },
    set_FieldId: function (value) {
        this._fieldId = value;
        this.raisePropertyChanged("FieldId");
    },
    get_FieldIndex: function () {
        return this._fieldIndex;
    },
    set_FieldIndex: function (value) {
        this._fieldIndex = value;
        this.raisePropertyChanged("FieldIndex");
    },
    get_parentQuestion: function () {
        /// <returns type="Rez.Survey.Question">The parent question object reference</returns>
        return this._parentQuestion;
    },
    set_parentQuestion: function (value) {
        /// <param name="value" type="Rez.Survey.Question">Sets the reference to the parent question object.</param>
        this._parentQuestion = value;
        this.get_parentQuestion().addField(this);
    },

    // events
    add_change: function (handler) {
        /// <summary>Adds a event handler for the change event.</summary>
        /// <param name="handler" type="Function">The handler to add to the event.</param>
        this.get_events().addHandler("field.change", handler);
    },
    remove_change: function (handler) {
        /// <summary>Removes a event handler for the change event.</summary>
        /// <param name="handler" type="Function">The handler to remove from the event.</param>
        this.get_events().removeHandler("field.change", handler);
    },
    _raise_change: function (sender, args) {
        this.log("Rez.Survey.Field[\"" + this.get_id() + "\"]._raise_change()");
        // notify all other questions referencing the same field id.
        var handler = this.get_events().getHandler("field.change");
        if (handler) {
            handler(this, args);
        }
    },

    add_focus: function (handler) {
        /// <summary>Adds a event handler for the focus event.</summary>
        /// <param name="handler" type="Function">The handler to add to the event.</param>
        this.get_events().addHandler("field_focus", handler);
    },
    remove_focus: function (handler) {
        /// <summary>Removes a event handler for the focus event.</summary>
        /// <param name="handler" type="Function">The handler to remove from the event.</param>
        this.get_events().removeHandler("field_focus", handler);
    },
    _raise_focus: function (e) {
        this.log("Rez.Survey.Field[\"" + this.get_id() + "\"]._raise_focus()");
        var ele = this.get_element();
        if (Rez.Survey.RadioButtonField.isInstanceOfType(this)) {
            // debugger;
        }
        else if ((e != null && e.target != ele) && false == (ele.isDisabled == true || (ele.tagName.toLowerCase() == "input" && ele.type.toLowerCase() == "hidden"))) {
            ele.focus();
        }
        var handler = this.get_events().getHandler("field_focus");
        if (handler) {
            handler(this, e);
        }
    },

    add_blur: function (handler) {
        /// <summary>Adds a event handler for the blur event.</summary>
        /// <param name="handler" type="Function">The handler to add to the event.</param>
        this.get_events().addHandler("blur", handler);
    },
    remove_blur: function (handler) {
        /// <summary>Removes a event handler for the blur event.</summary>
        /// <param name="handler" type="Function">The handler to remove from the event.</param>
        this.get_events().removeHandler("blur", handler);
    },
    _raise_blur: function (e) {
        this.log("Rez.Survey.Field[\"" + this.get_id() + "\"]._raise_blur()");
        if (Sys.Browser.agent == Sys.Browser.InternetExplorer) {
            if (this.get_element() == document.activeElement) {
                return false;
            }
        }
        var handler = this.get_events().getHandler("blur");
        if (handler) {
            handler(this, e);
        }
    },
    focus: function (e) {
        this.log("Rez.Survey.Field[\"" + this.get_id() + "\"].focus()");
        this._raise_focus(e);
    },
    blur: function (e) {
        this.log("Rez.Survey.Field[\"" + this.get_id() + "\"].blur()");
        this._raise_blur(e);
    }
}
Rez.Survey.Field.registerClass("Rez.Survey.Field", Rez.Survey.Control);
/// <reference name="MicrosoftAjax.js"/>
/// <reference path="Rez.Survey.Control.js"/>
/// <reference path="Rez.Survey.Element.js"/>
/// <reference path="Rez.Survey.Question.js"/>
/// <reference path="Rez.Survey.Container.js"/>
/// <reference path="Rez.Survey.Variable.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Survey = function(element) {

    // stores a delegate so it can be removed when the object is disposed.
    this._createHandlersDelegate = null;

    this._defaultHelpControl = null;
    this._currentHelpControl = null;
    this._isDirty = false; // this is used by sa.com
    Rez.Survey.Survey.initializeBase(this, [element]);

    this.helpContainerName = null;

    this._currentQuestion = null;

    this._hasValidateExecuted = false;

    this._commandHandlerDelegate = null;

    this._focusQuestion = null;
    this.__helpScrolling = false;
    this.__uiUpdaterTimer = null;
    this.__uiDirty = false;
    this.__surveyDialogContext = {
        isOpen: false,
        focusQuestion: null,
        set_focusQuestion: function(value) {
            this.focusQuestion = value;
        },
        get_focusQuestion: function() {
            return this.focusQuestion;
        }
    };

    this._variables = null;
    this._html5Mode = false;

    this._percentComplete = 0;

};

Rez.Survey.Survey.prototype = {
    /******************************************************
    ****             Initialize Functions.             ****
    ******************************************************/
    initialize: function() {
        Rez.Survey.Survey.callBaseMethod(this, "initialize");
        // Create event handler so all the control's event handlers get create (after)
        // all the child controls have been created. the event delegate is stored as a
        // member field so it can be removed after it runs.
        this._createHandlersDelegate = Function.createDelegate(this, this.createHandlers);
        window.Sys.Application.add_load(this._createHandlersDelegate);
        // Initialize UI Update Timer.
        if (this.__uiUpdaterTimer == null) {
            this.__uiUpdaterTimer = window.setInterval(Function.createDelegate(this, this.refreshUI), 1000);
        }
    },

    load: function() {
        Rez.Survey.Survey.callBaseMethod(this, "load");
        if (this.get_focusQuestion() != null) {
            this.get_focusQuestion().focus();
        }
        this.processDisplayTracking();
    },

    dispose: function() {
        Rez.Survey.Survey.callBaseMethod(this, "dispose");
    },

    createHandlers: function() {
        // remove the handler so it doesn't get fired each time there is a request.
        window.Sys.Application.remove_load(this._createHandlersDelegate);
        //this.preload();
        this.load();
    },

    /***************************
    ****     Properties     ****
    ***************************/
    get_html5Mode: function() {
        return this._html5Mode;
    },
    set_html5Mode: function(value) {
        this._html5Mode = value;
    },

    get_percentComplete: function() {
        return this._percentComplete;
    },
    set_percentComplete: function(value) {
        this._percentComplete = value;
    },

    get_helpContainerName: function() {
        return this.helpContainerName;
    },
    set_helpContainerName: function(value) {
        this.helpContainerName = value;
    },

    get_currentQuestion: function() {
        return this._currentQuestion;
    },
    set_currentQuestion: function(value) {
        this._currentQuestion = value;
    },

    get_focusQuestion: function() {
        /// <summary>Gets the question element that should be focused when the page is initialized.</summary>
        /// <returns type="Rez.Survey.Question">The question to be focused.</returns>
        return this._focusQuestion;
    },
    set_focusQuestion: function(value) {
        /// <summary>Sets the question element that should be focused when the page is initialized.</summary>
        /// <param name="value" type="Rez.Survey.Question">The question to be focused.</param>
        this._focusQuestion = value;
    },

    reformatStyles: function() {
        return; // try to disable IE 7 Recalc hacks
        if (typeof(window.IE7) != "undefined") {
            if (this._delayedRecalc != null) {
                window.clearTimeout(this._delayedRecalc);
                this._delayedRecalc = null;
            }
            window.setTimeout(Function.createDelegate(this, this._recalc), 60);
        }
        this.showHelp();
    },
    _recalc: function() {
        if (window.IE7.recalc) {
            window.IE7.recalc();
        }
        this._delayedRecalc = null;
    },

    GetVisibleBounds: function(element) {
        var top = element.offset().top;
        if ($(document).scrollTop() > top) {
            top = $(document).scrollTop();
        }
        var left = element.offset().left;
        var width = element.width();
        var height = element.height();
        if (height > $(window).height()) {
            height = $(window).height();
        }
        if (height + top > $(window).height() + $(document).scrollTop()) {
            height = height - ((height + top) - ($(window).height() + $(document).scrollTop()));
        }
        if (height + top > element.height() + element.offset().top) {
            height = height - ((height + top) - (element.height() + element.offset().top));
        }
        return {
            Top: top,
            Left: left,
            Height: height,
            Width: width
        };
    },
    hideHelp: function (question) {
        if (this._raise_hideHelp({target: question})) {
            return;
        }
        // reference the help container element.
        var helpContainer = $("#" + this.helpContainerName);
        // always clear help container
        helpContainer.html("");
    },
    updateUI: function() {
        this.__uiDirty = true;
    },
    refreshUI: function(force) {
        if (this.__uiDirty || force == true) {
            try {
                this.showHelp();
            } catch(ex) {
            }
            // additional UI updaters could be added here.
        }
        this.__uiDirty = false;
    },

    _capTheQuestionElement: function() {
        $("body .helpCap").remove();
        if (this.get_currentQuestion() == null) {
            return;
        }
        var theElementDiv = $(this.get_currentQuestion().get_element());
        if (theElementDiv.data("endcap") != true) {
            theElementDiv.data("endcap", true);
            var c = $($(".Control", theElementDiv));
            c.css("margin-left", c.css("margin-left"));
            c.css("margin-right", "9px");
            theElementDiv.width(theElementDiv.width() - 10);
        }
        // there is no help, build an end cap.
        if (theElementDiv.length == 1) {
            var t = $(".top", theElementDiv);
            var m = $(".middle", theElementDiv);
            var b = $(".bottom", theElementDiv);
            var obj = $("<div class=\"helpCap\"><div class=\"top\"></div><div class=\"middle\"></div><div class=\"bottom\"></div></div>");
            $(".top", obj).height(t.height());
            $(".middle", obj).height(m.height());
            $(".bottom", obj).height(b.height());
            obj.css({
                "top": theElementDiv.offset().top,
                "left": theElementDiv.offset().left + theElementDiv.width()
            });
            $("body").append(obj);
        }
    },

    showHelp: function () {
        if (this._raise_showHelp({ target: this.get_currentQuestion() })) {
            return;
        }
        try {
            // reference the help container element.
            var helpContainer = $("#" + this.helpContainerName);
            if (helpContainer.length == 0) {
                if (this.get_html5Mode()) {
                    return;
                }
                this._capTheQuestionElement();
                return;
            }
            var helpArea = this.GetVisibleBounds(helpContainer);
            // always clear help container
            helpContainer.html("<div class=\"helpRelative\" style=\"position: relative;\"/>");
            var helpRelative = $("div.helpRelative", helpContainer);
            helpRelative.height(helpContainer.innerHeight());
            helpRelative.width(helpContainer.innerWidth());
            if (this.get_currentQuestion() == null) {
                this.log("Rez.Survey.Survey.showHelp()  there is no question selected.");
                return; // nothing to show.
            }
            // reference the current question object
            var theHelpContent = this.get_currentQuestion().get_help();
            var theElementDiv = $(this.get_currentQuestion().get_element());
            this.get_currentQuestion().addCssClass("selected");
            if (theHelpContent == null) {
                if (this.get_html5Mode()) {
                    return; // we don't need to do the end cap when in HTML5 mode.
                }
                if (theElementDiv.data("endcap") != true) {
                    theElementDiv.data("endcap", true);
                    var c = $($(".Control", theElementDiv));
                    c.css("margin-left", c.css("margin-left"));
                    c.css("margin-right", "9px");
                    theElementDiv.width(theElementDiv.width() - 10);
                }
                helpRelative.css({ "left": -10 });
                // there is no help, build an end cap.
                if (theElementDiv.length == 1) {
                    var t = $(".top", theElementDiv);
                    var m = $(".middle", theElementDiv);
                    var b = $(".bottom", theElementDiv);
                    var obj = $("<div class=\"helpCap\"><div class=\"top\"></div><div class=\"middle\"></div><div class=\"bottom\"></div></div>");
                    $(".top", obj).height(t.height());
                    $(".middle", obj).height(m.height());
                    $(".bottom", obj).height(b.height());
                    obj.css("top", theElementDiv.offset().top - helpContainer.offset().top);
                    helpRelative.append(obj);
                }
            } else {
                if (!this.get_html5Mode()) {
                    helpRelative.css({ "left": -1 });
                }
                helpArea.Height = helpArea.Height - 2;
                var help = $("<div class=\"Help\"><div class=\"Title\"></div><div class=\"Body\"></div></div>");
                $(".Title", help).html(theHelpContent.Title);
                $(".Body", help).html(theHelpContent.Body);
                help.css("position", "absolute");
                help.css("visibility", "hidden");
                help.width(helpArea.Width - 2);
                helpRelative.append(help);
                var helpMouseDownDelegate = Function.createDelegate(this, function() { this.__helpScrolling = true; });
                var helpMouseUpDelegate = Function.createDelegate(this, function() { this.__helpScrolling = false; });
                //var helpClickDelegate = function(e) { alert("What?"); }
                //$(".Body", help).click(helpClickDelegate);
                $(".Body", help).mousedown(helpMouseDownDelegate);
                $(".Body", help).mouseup(helpMouseUpDelegate);
                // if the help item is taller than the help area, make the element scrolling.
                if (theElementDiv.outerHeight(false) > help.height()) {
                    help.height(theElementDiv.outerHeight(false) - 2);
                }
                if (help.height() > helpArea.Height) {
                    help.css("top", helpArea.Top - helpContainer.offset().top);
                    $(".Body", help).css({ "overflow": "auto" });
                    $(".Body", help).height(helpArea.Height - ($(".Title", help).outerHeight(true) + 10));
                } else {
                    // the help will fit in the area.
                    // now, make sure the help item aligns with the questions.
                    if (theElementDiv.offset().top + help.height() > helpArea.Height + helpArea.Top) {
                        help.css("top", ((helpArea.Height + helpArea.Top) - help.height()) - helpContainer.offset().top);
                    } else {
                        help.css("top", theElementDiv.offset().top - helpContainer.offset().top);
                    }
                }
                help.hide().show().css("visibility", "visible");
            }
            // }), 0);
        } catch(ex) {
            this.log("Help could not be shown: " + ex.message);
        }
    },

    setQuestionFocus: function(item) {
        try {
            this.logIndent();
            this.log("Rez.Survey.Survey[\"" + this.get_id() + "\"].setQuestionFocus(\"" + (item == null ? "null" : item.get_id()) + "\")");
            this.__helpScrolling = false;

            if (item != this.get_currentQuestion()) {
                this.hideHelp(this.get_currentQuestion());
                if (item == null) {
                    this.set_currentQuestion(null);
                    this.refreshUI(true);
                    return;
                } else if (this.get_currentQuestion() != null) {
                    //this.get_currentQuestion().blur();
                    var current = this.get_currentQuestion();
                    this.set_currentQuestion(item);
                    current.blur();
                } else {
                    this.set_currentQuestion(item);
                }
                if (this.__surveyDialogContext.isOpen == false) {
                    var o = $(this.get_currentQuestion().get_element());
                    var topX = o.offset().top;
                    var bottomX = o.offset().top + o.outerHeight(true);
                    var bodyScrollTop = $(document).scrollTop();
                    var winHeight = $(window).height();
                    if (Sys.Browser.name == "WebKit") {
                        window.setTimeout(Function.createDelegate(this, this.showHelp), 100);
                        //this.showHelp();
                        return;
                    }
                    if (bodyScrollTop > o.offset().top) {
                        window.setTimeout(Function.createCallback(Function.createDelegate(this, this._doScrollTo), o.offset().top.toString()), 50);
                    } else if ((winHeight + bodyScrollTop) < bottomX) {
                        var x = bottomX - winHeight;
                        window.setTimeout(Function.createCallback(Function.createDelegate(this, this._doScrollTo), x.toString()), 50);
                    } else {
                        this.showHelp();
                    }
                }
            }
        } finally {
            this.logUnindent();
        }
    },

    _doScrollTo: function() {
        var x;
        if (arguments.length == 1) {
            x = arguments[0];
        } else {
            x = arguments[1];
        }
        try {
            $("html,body").animate({ "scrollTop": x }, 200, Function.createDelegate(this, this.showHelp));
        } catch(e) {
            alert(e.message);
            this.showHelp();
        }
    },

    validate: function() {
        this.setQuestionFocus(null);
        if (this.evaluateValidationRules()) {
            this._isDirty = false;
            return true;
        } else {
            this._hasValidateExecuted = true;
            return false;
        }
    },

    add_showHelp: function(handler) {
        this.get_events().addHandler("showHelp", handler);
    },
    remove_showHelp: function(handler) {
        this.get_events().removeHandler("showHelp", handler);
    },
    _raise_showHelp: function(e) {
        var handler = this.get_events().getHandler("showHelp");
        if (handler) {
            handler(this, e);
            return true;
        }
        return false;
    },

    add_hideHelp: function (handler) {
        this.get_events().addHandler("hideHelp", handler);
    },
    remove_hideHelp: function (handler) {
        this.get_events().removeHandler("hideHelp", handler);
    },
    _raise_hideHelp: function (e) {
        var handler = this.get_events().getHandler("hideHelp");
        if (handler) {
            handler(this, e);
            return true;
        }
        return false;
    },

    add_databaseCall: function(handler) {
        this.get_events().addHandler("dbcall", handler);
    },
    remove_databaseCall: function(handler) {
        this.get_events().removeHandler("dbcall", handler);
    },
    _raise_databaseCall: function(e) {
        var handler = this.get_events().getHandler("dbcall");
        if (handler) {
            handler(this, e);
        }
    },
    databaseCall: function(methodName, parameters) {
        var inCache = false;
        var resutls = null;
        if (this._cached_databaseCall_resutls == null) {
            this._cached_databaseCall_resutls = new Array();
        }
        for (var i = 0; i < this._cached_databaseCall_resutls.length; i++) {
            if (this._cached_databaseCall_resutls[i].methodName == methodName && this._cached_databaseCall_resutls[i].parameters.length == parameters.length) {
                var paramsMisMatch = false;
                for (var p = 0; p < this._cached_databaseCall_resutls[i].parameters.length; p++) {

                    if (this._cached_databaseCall_resutls[i].parameters[p] != parameters[p]) {
                        paramsMisMatch = true;
                        break;
                    }
                }
                if (paramsMisMatch == false) {
                    resutls = this._cached_databaseCall_resutls[i].resutls;
                    inCache = true;
                    break;
                }
            }
        }
        if (inCache == false) {
            // build event arguments to be used when raising an event.
            var e = new Rez.Survey.DatabaseCallEventArgs(methodName, parameters);
            this._raise_databaseCall(e);
            resutls = e.get_results();
            // store the results in cache (there is no timeout specified for the cache.  The cache is client side and will reset when the page is changed or reloaded.)
            this._cached_databaseCall_resutls.push({ methodName: methodName, parameters: parameters, resutls: resutls });
        }
        return resutls;
    },

    add_command: function(handler) {
        this.get_events().addHandler("command", handler);
    },
    remove_command: function(handler) {
        this.get_events().removeHandler("command", handler);
    },
    _raise_command: function(e) {
        var handler = this.get_events().getHandler("command");
        if (handler) {
            handler(this, e);
        }
    },
    command: function(e) {
        this._raise_command(e);
    },

    dialogDismissed: function() {
        this.log("Rez.Survey.Survey[\"" + this.get_id() + "\"].dialogDismissed()");
        try {
            this.__surveyDialogContext.isOpen = false;
            var method = Function.createDelegate(this, function() {
                this.log("delayed dialog dismissed.");
                if (this.__surveyDialogContext.get_focusQuestion() != null) {
                    this.setQuestionFocus(null);
                    window.setTimeout(Function.createDelegate(this, function() {
                        this.log("delayed focus.");
                        this.set_currentQuestion(this.__surveyDialogContext.get_focusQuestion());
                        this.__surveyDialogContext.get_focusQuestion().focus();
                        this.__surveyDialogContext.set_focusQuestion(null);
                    }), 100);
                }
            });
            window.setTimeout(method, 100);
        } catch(ex) {
            debugger;
        }
    },

    //#region fire event event handlers
    fireEvent: function(code) {
        this._raise_event({ Code: code });
    },
    add_event: function(handler) {
        this.get_events().addHandler("event", handler);
    },
    remove_event: function(handler) {
        this.get_events().removeHandler("event", handler);
    },
    _raise_event: function(e) {
        var handler = this.get_events().getHandler("event");
        if (handler) {
            handler(this, e);
        }
    },
    //#endregion

    //#region Alert dialog event handlers
    showAlert: function(title, body, importance) {
        this.log("Rez.Survey.Survey[\"" + this.get_id() + "\"].showAlert()");
        this.__surveyDialogContext.isOpen = true;
        this.__surveyDialogContext.set_focusQuestion(this.get_currentQuestion());
        this._raise_alert({ "title": title, "body": body, "importance": importance, "dialogDismissHandler": Function.createDelegate(this, this.dialogDismissed) });
    },

    add_alert: function(handler) {
        this.get_events().addHandler("alert", handler);
    },
    remove_alert: function(handler) {
        this.get_events().removeHandler("alert", handler);
    },
    _raise_alert: function(e) {
        var handler = this.get_events().getHandler("alert");
        if (handler) {
            handler(this, e);
        } else {
            window.alert(e.body);
        }
    },
    //#endregion

    //#region confirmation dialog event
    showConfirm: function(sender, args, title, body, importance, yesFunction, noFunction) {
        this.__surveyDialogContext.isOpen = true;
        this.__surveyDialogContext.set_focusQuestion(this.get_currentQuestion());
        this._raise_confirm({
            "title": title,
            "body": body,
            "importance": importance,
            "yesFunction": Function.createDelegate(this, function() {
                this.dialogDismissed();
                yesFunction(sender, args);
            }),
            "noFunction": Function.createDelegate(this, function() {
                this.dialogDismissed();
                noFunction(sender, args);
            })
        });
    },

    add_confirm: function(handler) {
        this.get_events().addHandler("confirm", handler);
    },
    remove_confirm: function(handler) {
        this.get_events().removeHandler("confirm", handler);
    },
    _raise_confirm: function(e) {
        var handler = this.get_events().getHandler("confirm");
        if (handler) {
            handler(this, e);
        } else {
            if (window.confirm(e.body)) {
                e.yesFunction();
            } else {
                e.noFunction();
            }
        }
    },
    //#endregion
    

    //#region custom dialog event
    showCustomDialog: function (sender, title, body, options) {
        this.__surveyDialogContext.isOpen = true;
        this.__surveyDialogContext.set_focusQuestion(this.get_currentQuestion());
        
        this._raise_customDialog({
            "title": title,
            "body": body,
            "buttons" : options.buttons == null ? [{ "text": "OK", action: function() {return true;}, dismissDialog: true }] : options.buttons
        });
    },

    add_customDialog: function (handler) {
        this.get_events().addHandler("customDialog", handler);
    },
    remove_customDialog: function (handler) {
        this.get_events().removeHandler("customDialog", handler);
    },
    _raise_customDialog: function (e) {
        var handler = this.get_events().getHandler("customDialog");
        if (handler) {
            handler(this, e);
        } else {
            throw "custom dialog event handler has not been attached for te survey control";
        }
    },
    //#endregion

    //#region field changed event
    fieldChanged: function(field, args) {
        this._raise_fieldChanged(field, args);
        this.getVariableById(args.fieldId).set_value(args.value);
    },
    add_fieldChanged: function(handler) {
        this.get_events().addHandler("fieldChanged", handler);
    },
    remove_fieldChanged: function(handler) {
        this.get_events().removeHandler("fieldChanged", handler);
    },
    _raise_fieldChanged: function(sender, e) {
        var handler = this.get_events().getHandler("fieldChanged");
        if (handler) {
            handler(sender, e);
        }
    },
    //#endregion

    //#region metrics tracking
    RaiseTrack: function(element, type, code) {
        this.log("Rez.Survey.Survey[\"" + this.get_id() + "\"].RaiseTrack()");
        this._raise_tracking({
            target: element,
            trackingType: type,
            trackingCode: code
        });
    },
    add_tracking: function(handler) {
        this.get_events().addHandler("track", handler);
    },
    remove_tracking: function(handler) {
        this.get_events().removeHandler("track", handler);
    },
    _raise_tracking: function(e) {
        var handler = this.get_events().getHandler("track");
        if (handler) {
            handler(this, e);
        }
    },
    //#endregion

    registerVariable: function(variable) {
        /// <summary>Add the variable to the list of registered variables and wire up events.</summary>
        /// <param name="variable" type="Rez.Survey.Variable">The variable object to register.</param>
        if (this._variables == null) {
            this._variables = new Array();
        }
        for (var i = 0; i < this._variables.length; i++) {
            if (this._variables[i].get_variableId() == variable.get_variableId()) {
                throw "The variable object has already been registered.";
            }
        }
        this._variables.push(variable);
    },
    getVariableById: function(id) {
        /// <summary>Searches the list of registered variables for a variable with the matching Field ID.</summary>
        /// <param name="id" type="Number">The Field ID to search for.</param>
        /// <returns type="Rez.Survey.Variable">The found Variable (null if no match was found)</returns>
        for (var i = 0; i < this._variables.length; i++) {
            if (this._variables[i].get_variableId() == id) {
                return this._variables[i];
            }
        }
        return null;
    },
    getVariableByName: function(name) {
        /// <summary>Searches the list of registered variables for a variable with the matching name.</summary>
        /// <param name="name" type="String">The name to search for.</param>
        /// <returns type="Rez.Survey.Variable">The found Variable (null if no match was found)</returns>
        for (var i = 0; i < this._variables.length; i++) {
            if (this._variables[i].get_variableName() == name) {
                return this._variables[i];
            }
        }
        return null;
    }
};

Rez.Survey.Survey.descriptor = {
    properties: [
        { name: "helpContainerName", type: String },
        { name: "currentQuestion", type: Rez.Survey.Question },
        { name: "focusQuestion", type: String }
    ]
};

Rez.Survey.Survey.registerClass("Rez.Survey.Survey", Rez.Survey.Container);

if (typeof(Sys) !== 'undefined') {
    Sys.Application.notifyScriptLoaded();
}
/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Calculation = function(element) {
    Rez.Survey.Calculation.initializeBase(this, [element]);
    this._calculationTriggerQuestions = new Array();
    this._calculationFunctionDelegate = null;
}

Rez.Survey.Calculation.prototype = {

    initialize: function () {
        Rez.Survey.Calculation.callBaseMethod(this, "initialize");
    },

    dispose: function () {
        Rez.Survey.Calculation.callBaseMethod(this, "dispose");
    },

    load: function () {
        Rez.Survey.Calculation.callBaseMethod(this, "load");

        for (var i = 0; i < this._calculationTriggerQuestions.length; i++) {
            this._calculationTriggerQuestions[i] = $find(this._calculationTriggerQuestions[i]);
            this._calculationTriggerQuestions[i].add_changed(Function.createDelegate(this, this.evaluateCalculationFunction));
        }
    },

    get_calculationFunctionDelegate: function () {
        return this._calculationFunctionDelegate;
    },

    set_calculationFunctionDelegate: function (value) {
        this._calculationFunctionDelegate = value;
    },

    evaluateCalculationFunction: function (sender, args) {
        this.log("<b>Rez.Survey.Calculation.evaluateCalculationFunction</b>: ElementId = " + this.get_id());
        if (this._calculationFunctionDelegate != null) {
            var newValue = this._calculationFunctionDelegate();
            // this.set_value(newValue, args);
            this.get_fields()[0].set_value((newValue == null) ? "" : newValue.toString(), args);
        }
    },


    get_calculationTriggerQuestions: function () {
        return this._calculationTriggerQuestions;
    },
    set_calculationTriggerQuestions: function (value) {
        this._calculationTriggerQuestions = value;
    }
}

Rez.Survey.Calculation.descriptor = {
	properties: [
					{ name: "calculationFunctionDelegate", type: Function },
					{ name: "calculationTriggerQuestions", type: Array }
				]
}

Rez.Survey.Calculation.registerClass("Rez.Survey.Calculation", Rez.Survey.Question);

if (typeof (Sys) !== 'undefined')
	Sys.Application.notifyScriptLoaded();

/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.RadioButtonField = function(element) {
    Rez.Survey.RadioButtonField.initializeBase(this, [element]);

    this._groupName = null;

}

Rez.Survey.RadioButtonField.prototype = {

    get_groupName: function () {
        return this._groupName;
    },
    set_groupName: function (value) {
        this._groupName = value;
    },

    initialize: function () {
        Rez.Survey.RadioButtonField.callBaseMethod(this, "initialize");
        var items = document.getElementsByName(this._groupName);
        for (var i = 0; i < items.length; i++) {
            //$addHandler(items[i], "mousedown", Function.createDelegate(this, this.handlerRadioClick));
            $addHandler(items[i], "click", Function.createDelegate(this, this.OnChange));
            $addHandler(items[i], "focus", Function.createDelegate(this, this.focus));
            $addHandler(items[i], "blur", Function.createDelegate(this, this.blur));
        }
    },
    dispose: function () {
        Rez.Survey.RadioButtonField.callBaseMethod(this, "dispose");
    },
//    handlerRadioClick: function (sender, args) {
//        //debugger;
//        if ($(sender.target).attr("checked") == true) {
//            // uncheck it.
//            $(sender.target).removeAttr("checked");
//            sender.preventDefault();
//            return false;
//        }
//        return true;
//        //this._raise_change(sender, args);
//    },
    get_value: function () {
        var items = document.getElementsByName(this._groupName);
        for (var i = 0; i < items.length; i++) {
            if (items[i].checked) {
                return items[i].value;
            }
        }
        return "";
    },
    set_value: function (value) {
        var items = document.getElementsByName(this._groupName);
        for (var i = 0; i < items.length; i++) {
            items[i].checked = (items[i].value == value);
        }
    },
//    focus: function (from) {
//        if (from != true) {
//            this.get_parent().focus();
//        }
//    },
//    blur: function (from) {
//        if (from == true) {

//        }
//        else {
//            this.get_parent().blur();
//        }
//    },
    setOptions: function (items) {

    }
}

Rez.Survey.RadioButtonField.registerClass("Rez.Survey.RadioButtonField", Rez.Survey.Field);

/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Command = function (element) {
    Rez.Survey.Command.initializeBase(this, [element]);
    this._commandName = null;
    this._commandArgument = null;
    this._runAtServer = false;
}

Rez.Survey.Command.prototype = {

    initialize: function () {
        Rez.Survey.Command.callBaseMethod(this, "initialize");
        if (!this.get_runAtServer()) {
            $addHandler(this.get_element(), "click", Function.createDelegate(this, this.command));
        }
    },

    get_commandName: function () {
        return this._commandName;
    },
    set_commandName: function (value) {
        this._commandName = value;
    },
    get_commandArgument: function () {
        return this._commandArgument;
    },
    set_commandArgument: function (value) {
        this._commandArgument = value;
    },
    get_runAtServer: function () {
        return this._runAtServer;
    },
    set_runAtServer: function (value) {
        this._runAtServer = value;
    },
    command: function (e) {
        /// <param name="e" type="Sys.UI.DomEvent">The event object</param>
        e.preventDefault();
        e.stopPropagation();
        var args = new Rez.Survey.CommandArgs(this._commandName, this._commandArgument);
        var result = this.get_survey().command(args);
        if (result != null) {
            return result;
        }
        return false;
    }


}

Rez.Survey.Command.registerClass("Rez.Survey.Command", Rez.Survey.Element);


Rez.Survey.CommandArgs = function(name, arg) {
	this._commandName = name;
	this._commandArgument = arg;
}

Rez.Survey.CommandArgs.prototype = {
	get_commandName: function() {
		return this._commandName;
	},
	set_commandName: function(value) {
		this._commandName = value;
	},
	get_commandArgument: function() {
		return this._commandArgument;
	},
	set_commandArgument: function(value) {
		this._commandArgument = value;
	}
}

Rez.Survey.CommandArgs.registerClass("Rez.Survey.CommandArgs", Sys.CancelEventArgs);


/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Numeric = function (element) {
    Rez.Survey.Numeric.initializeBase(this, [element]);
    this._allowNegativeSign = true;
    this._allowDecimalPoint = true;
}

Rez.Survey.Numeric.prototype = {

    initialize: function () {
        Rez.Survey.Numeric.callBaseMethod(this, "initialize");

    },

    dispose: function () {
        Rez.Survey.Numeric.callBaseMethod(this, "dispose");
    },

    load: function () {
        Rez.Survey.Numeric.callBaseMethod(this, "load");
        // make the input field only accept numbers.
        var field = this.get_fields()[0];
        $addHandler(field.get_element(), "keypress", Function.createDelegate(this, this.NumericInputKeypress));
        //$addHandler(field.get_element(), "change", Function.createDelegate(this, this.ChangeValue));
    },
    _raise_change: function (sender, args) {
        // intercept the change event.  This allows us to alter the value before it it processed by the reset of the survey.
        var value = args.get_newValue();
        var ele = this.get_fields()[0].get_element();

        var num = parseFloat(ele.getAttribute('maxvalue'));
        var textValue = parseFloat(value.replace(",", ""));
        if (isNaN(textValue)) {
            args.set_newValue("");
        }
        else if (textValue > num) {
            args.set_newValue("");
        }
        else {
            if (this._allowNegativeSign == false) {
                textValue = Math.abs(textValue);
            }
            if (this._allowDecimalPoint == false) {
                textValue = Math.round(textValue);
            }
            args.set_newValue(textValue.toString());
        }
        ele.value = args.get_newValue();
        Rez.Survey.Numeric.callBaseMethod(this, "_raise_change", new Array(sender, args));
    },
    ChangeValue: function (e) {
        var num = parseFloat(e.target.getAttribute('maxvalue'));
        var textValue = parseFloat(e.target.value.replace(",", ""));
        if (isNaN(textValue)) {
            e.target.value = "";
            return;
        }
        if (isNaN(num) == false && textValue > num) {
            e.target.value = "0";
            return;
        }
        if (this._allowNegativeSign == false) {
            textValue = Math.abs(textValue);
        }
        if (this._allowDecimalPoint == false) {
            textValue = Math.round(textValue);
        }
        e.target.value = textValue.toString();
    },

    get_allowNegativeSign: function () {
        return this._allowNegativeSign;
    },
    set_allowNegativeSign: function (value) {
        this._allowNegativeSign = value;
    },

    get_allowDecimalPoint: function () {
        return this._allowDecimalPoint;
    },
    set_allowDecimalPoint: function (value) {
        this._allowDecimalPoint = value;
    },

    NumericInputKeypress: function (e) {
        var key = null;
        var keychar = "";
        var validchars = "0123456789";
        if (this.get_allowNegativeSign()) {
            validchars += "-";
        }
        if (this.get_allowDecimalPoint()) {
            validchars += ".";
        }
        key = null;

        if (window.event) {
            key = window.event.keyCode;
        }
        else if (e) {
            key = e.charCode;
        }

        if (key == null) {
            return true;
        }
        keychar = String.fromCharCode(key);
        keychar = keychar.toLowerCase();
        validchars = validchars.toLowerCase();
        if (validchars.indexOf(keychar) != -1) {
            // remove max keypress validation becuase it does not work for fields with decimals enabled - NPC-115
            return true;
            /*
            var num = e.target.getAttribute('maxvalue');
            var textValue = e.target.value + keychar;

            if (num == null) {
                // No maximum value Specified.
                return true;
            }
            if (parseFloat(textValue) <= parseFloat(num)) {
                // The maximum value would be exceeded.
                return true;
            }
            if (textValue == "-") {
                return true;
            }
            else {
                if (!window.event) {
                    e.returnValue = false;
                    e.cancel = true;
                    e.stopPropagation();
                    e.preventDefault();
                }
                else {
                    window.event.returnValue = false;
                }
                return false;
            }
            */
        }
        if (key == null || key == 0 || key == 8 || key == 9 || key == 13 || key == 27) {
            // this was not number, but it was a control key.
            return true;
        }

        // this was not a valid key
        if (!window.event) {
            e.returnValue = false;
            e.cancel = true;
            e.stopPropagation();
            e.preventDefault();
        }
        else {
            window.event.returnValue = false;
        }
        return false;
    }

}


Rez.Survey.Numeric.registerClass("Rez.Survey.Numeric", Rez.Survey.Question);

if (typeof (Sys) !== 'undefined') {
    Sys.Application.notifyScriptLoaded();
}

/// <reference name="MicrosoftAjax.js"/>
/// <reference path="Rez.Survey.Variable.js"/>
/// <reference path="Rez.Survey.Question.js"/>
/// <reference path="Rez.Survey.Survey.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.VariableChangedEventArgs = function (source, oldValue, newValue, innerArgs) {
    /// <summary>Creates an Variable Changed Event Argument class object.</summary>
    /// <param name="source" type="Rez.Survey.Control">The source control that started the change value event.</param>
    /// <param name="oldValue" type="String">The original value being replaced.</param>
    /// <param name="newValue" type="String">The new value being saved.</param>
    /// <param name="innerArgs" type="Rez.Survey.VariableChangedEventArgs">This is event that triggered this event.  The first event would have a value of null.</param>
    this._source = source;
    this._oldValue = oldValue;
    this._newValue = newValue;
    if (innerArgs != null && Rez.Survey.VariableChangedEventArgs.isInstanceOfType(innerArgs) == false) {
        throw "The innerArgs parameter must be an instance of 'Rez.Survey.VariableChangedEventArgs'";
    }
    this._innerEventArgs = innerArgs;

    this._survey = null;
    this._variable = null;
    this._element = null;
    this._question = null;
    this._field = null;


    if (Rez.Survey.Question.isInstanceOfType(this._source)) {
        this._question = this._source;
        this._element = this._question;
        this._survey = this._source.get_survey();
        this._variable = this._question.get_variableNames()[0];
        this._field = this._question.get_fields()[0];
    }
    else if (Rez.Survey.Field.isInstanceOfType(this._source)) {
        this._field = this._source;
        this._question = this._source.get_parentQuestion();
        this._element = this._question;
        this._survey = this._question.get_survey();
    }
    else if (Rez.Survey.Variable.isInstanceOfType(this._source)) {
        this._variable = this._source;
        this._survey = this._variable.get_survey();
    }
    else {
        throw "unknown source object (" + ((this._source==null)?"null":Object.getTypeName(this._source)) + ") started a variable change event.";
    }
}

Rez.Survey.VariableChangedEventArgs.prototype = {
    /*
    addTransactionalData: function (field, oldValue, newValue) {
    this._transactionRollbackInformation.add(new Array(field, oldValue, newValue));
    },
    */
    DetectLoop: function (source) {
        return (this._innerEventArgs != null && (this._innerEventArgs._source == source || this._innerEventArgs.DetectLoop(source)));
    },

    get_oldValue: function () {
        /// <returns type="String">returns the original value of the variable.</returns>
        return this._oldValue;
    },
    set_oldValue: function (value) {
        /// <param name="value" type="String">The original value being replaced.</param>
        this._oldValue = value;
    },

    get_newValue: function () {
        /// <returns type="String">returns the new value of the variable.</returns>
        return this._newValue;
    },
    set_newValue: function (value) {
        /// <param name="value" type="String">The new value being stored in the variable.</param>
        this._newValue = value;
    },

    get_variable: function () {
        /// <returns type="Rez.Survey.Variable">returns the Variable object that is being altered.</returns>
        return this._variable;
    },

    get_element: function () {
        /// <returns type="Rez.Survey.Element">returns the Question object that triggered the Variable 
        /// change. This value would be null when a question didn't trigger the change.</returns>
        return this._element;
    },

    get_survey: function () {
        return this._survey;
    },

    get_question: function () {
        return this._question;
    },

    get_field: function () {
        return this._field;
    },

    get_fieldId: function () {
        if (this._variable != null) {
            return this._variable.control.get_variableId();
        } else if (this._field != null) {
            return this._field.get_FieldId();
        } else {
            throw "Can not determine the fieldId because the neither the \"field\" or \"variable\" property has been assigned.";
        }
    },

    get_innerEventArgs: function () {
        return this._innerEventArg;
    },
    set_innerEventArgs: function (value) {
        if (value != null && Rez.Survey.VariableChangedEventArgs.isInstanceOfType(value) == false) {
            throw "The value parameter must be an instance of 'Rez.Survey.VariableChangedEventArgs'";
        }
        this._innerEventArg = value;
    }

}

Rez.Survey.VariableChangedEventArgs.descriptor = {
    properties: [
                    { name: "oldValue", type: String },
                    { name: "newValue", type: String },
                    { name: "variable", type: Rez.Survey.Variable },
                    { name: "question", type: Rez.Survey.Question }
                ]
}

Rez.Survey.VariableChangedEventArgs.registerClass("Rez.Survey.VariableChangedEventArgs", Sys.EventArgs);

/// <reference name="MicrosoftAjax.js"/>
/// <reference path="Rez.Survey.Control.js"/>
/// <reference path="Rez.Survey.Element.js"/>
/// <reference path="Rez.Survey.Survey.js"/>
/// <reference path="Rez.Survey.VariableChangedEventArgs.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.Variable = function (element) {

    this._surveyElement = null; // a reference to the host survey;
    this._variableName = null;
    this._variableId = null;
    this._UIElement = null;
    Rez.Survey.Variable.initializeBase(this, [element]);
}

Rez.Survey.Variable.prototype = {

    initialize: function () {
        Rez.Survey.Variable.callBaseMethod(this, "initialize");
    },

    get_survey: function () {
        /// <summary>Gets the parent survey object</summary>
        /// <returns type="Rez.Survey.Survey">Returns the parent survey object.</returns>
        return this._surveyElement;
    },
    set_survey: function (value) {
        /// <summary>Set the parent survey reference. This shoudl only be done when first loading the page.</summary>
        /// <param name="value" type="Rez.Survey.Survey">The parent survey object to be reference.</param>
        this._surveyElement = value;
        this._surveyElement.registerVariable(this);
    },

    get_variableName: function () {
        /// <summary>Gets the name of the variable</summary>
        /// <returns type="String">Returns the name.</returns>
        return this._variableName;
    },
    set_variableName: function (value) {
        /// <summary>Set the variable's name.</summary>
        /// <param name="value" type="String">The string to set the variable name to.</param>
        this._variableName = value;
    },

    get_variableId: function () {
        /// <returns type="Number" />
        return this._variableId;
    },
    set_variableId: function (value) {
        /// <param name="value" type="Number">The number to set the Variable's ID to.</param>
        this._variableId = value;
    },

    // this private function should be used to set all values.
    _onSetData: function (newData, oldData, args) {
        if (args != null && args.DetectLoop(this)) {
            return;
        }
        if (newData != oldData) {
            args2 = new Rez.Survey.VariableChangedEventArgs(this, oldData, newData, args);
            this.get_element().value = newData; // set the hidden input elements's value.
            this._raiseChanged(args2);
        }
    },

    set_data: function (data, args) {
        // this.log("Rez.Survey.Variable.set_data() called [" + this.get_id() + "]");
        /// <param name="value" type="String"></param>
        /// <param name="args" type="Rez.Survey.VariableChangedEventArgs"></param>
        var old = this.get_data();
        this._onSetData(data, old, args);
    },
    get_data: function () {
        //this.log("Rez.Survey.Variable.get_data() called [" + this.get_id() + "]");
        return this.get_element().value;
    },

    set_value: function (value, index, args) {
        //this.log("Rez.Survey.Variable.set_value() called [" + this.get_id() + "]");
        if (isNaN(index)) {
            debugger;
            alert("the index value must be a number.");
            return;
        }
        /// <param name="value" type="String"></param>
        /// <param name="index" type="Number"></param>
        /// <param name="args" type="Rez.Survey.VariableChangedEventArgs"></param>
        var old = this.get_data();
        var values = old.split("^");
        if (values.length <= index) {
            values.length = index + 1;
        }
        values[index] = value;
        var data = values.join("^");
        this._onSetData(data, old, args);
    },

    get_value: function (index) {
        //this.log("Rez.Survey.Variable.get_data() called [" + this.get_id() + "]");
        if (index == null) {
            debugger;
            alert("the index must be specified.");
            return;
        }
        /// <param name="index" type="Number"></param>
        var values = this.get_data().split("^");
        if (values.length <= index) {
            return "";
        } else {
            return values[index];
        }
    },
    add_UIElement: function(ele){
        this._UIElement = ele;
    },
    SetFocusToUIElement: function () {
         this._UIElement.focus();
    },
    add_changed: function (handler) {
        this.get_events().addHandler("valueChanged", handler);
    },
    remove_changed: function (handler) {
        this.get_events().removeHandler("valueChanged", handler);
    },
    _raiseChanged: function (args) {
        //this.log("Rez.Survey.Variable._raiseChanged() called [" + this.get_id() + "]");
        /// <param name="args" type="Rez.Survey.VariableChangedEventArgs">The variable change event arguments</param>
        var handler = this.get_events().getHandler("valueChanged");
        if (handler) {
            handler(this, args);
        }
    }

}

Rez.Survey.Variable.descriptor = {
    properties: [
                    {name: "survey", type: Rez.Survey.Survey }
                ]
}

Rez.Survey.Variable.registerClass("Rez.Survey.Variable", Rez.Survey.Control);

/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey");

Rez.Survey.DatabaseCallEventArgs = function (methodName, parameters) {
    this._methodName = methodName;
    this._parameters = parameters;
    this._results = null;
}

Rez.Survey.DatabaseCallEventArgs.prototype = {

    get_methodName: function () {
        return this._methodName;
    },

    get_parameters: function () {
        return this._parameters;
    },

    get_results: function () {
        return this._results;
    },
    set_results: function (value) {
        this._results = value;
    }

}

Rez.Survey.DatabaseCallEventArgs.descriptor = {
    properties: [
                    { name: "methodName", type: String },
                    { name: "methodName", type: Array },
                    { name: "results", type: Object }
                ]
}

Rez.Survey.DatabaseCallEventArgs.registerClass("Rez.Survey.DatabaseCallEventArgs", Sys.EventArgs);

/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey.Extenders");

Rez.Survey.Extenders.Date = function (element) {
    Rez.Survey.Extenders.Date.initializeBase(this, [element]);

    //date controls
    this._hiddenCtrId = null;
    this._monthCtrId = null;
    this._dayCtrId = null;
    this._yearCtrId = null;

    this._hiddenCtr = null;
    this._monthCtr = null;
    this._dayCtr = null;
    this._yearCtr = null;

    this._field = null;
    //this._targetQuestionName;

    this._monthVal = "";
    this._dayVal = "";
    this._yearVal = "";

    this._isLoading = false;
    this._parentQuestion = null;
}

Rez.Survey.Extenders.Date.prototype = {

    initialize: function () {
        Rez.Survey.Extenders.Date.callBaseMethod(this, "initialize");
        this._hiddenCtr = window.$get(this._hiddenCtrId, this.get_element());
        if (this._monthCtrId != null) {
            this._monthCtr = window.$get(this._monthCtrId, this.get_element());
            window.$addHandler(this._monthCtr, "change", Function.createDelegate(this, this._month_changed));
            window.$addHandler(this._monthCtr, "focus", Function.createDelegate(this, this._month_focus));
        }
        if (this._dayCtrId != null) {
            this._dayCtr = window.$get(this._dayCtrId, this.get_element());
            window.$addHandler(this._dayCtr, "change", Function.createDelegate(this, this._day_changed));
            window.$addHandler(this._dayCtr, "focus", Function.createDelegate(this, this._day_focus));
        }
        if (this._yearCtrId != null) {
            this._yearCtr = window.$get(this._yearCtrId, this.get_element());
            window.$addHandler(this._yearCtr, "change", Function.createDelegate(this, this._year_changed));
            window.$addHandler(this._yearCtr, "focus", Function.createDelegate(this, this._year_focus));
        }
    },

    configure: function (parent) {
        this.log("Rez.Survey.Extenders.Date.configure() called [" + this.get_id() + "]");
        this._parentQuestion = parent;
        var variables = parent.get_variableNames();
        if (variables.length != 1) {
            throw "The Date Custom Control requires one (and only one) variable reference in the parent question.";
        }
        this._field = window.$create(Rez.Survey.Field, { "FieldId": variables[0].id, "FieldIndex": variables[0].index }, null, null, this._hiddenCtr);
        this._field.add_change(Function.createDelegate(this, this._field_changed));
        this._field.set_parentQuestion(parent);
    },

    load: function () {
        this.log("Rez.Survey.Extenders.Date.load() called [" + this.get_id() + "]");
        var v = this.get_question().get_variableNames()[0];
        var value = v.control.get_value((v.index == null) ? 0 : v.index);
        this._loadAnswer(value);
    },

    _field_changed: function (sender, args) {
        this.log("Rez.Survey.Extenders.Date._field_changed() called [" + this.get_id() + "]");
        if (!args.DetectLoop(this)) {
            this.log("Rez.Survey.Extenders.Date._field_changed() called [" + this.get_id() + "] :: loading answer.");
            this._loadAnswer(args.get_newValue());
        }
    },

    _loadAnswer: function (value) {
        this.log("Rez.Survey.Extenders.Date._loadAnswer() called [" + this.get_id() + "]");
        try {
            this._isLoading = true;
            if (value == null) {
                value = "";
            }
            var regexpPattern = "^";
            if (this._monthCtr != null) {
                regexpPattern += "(\\d{2})";
            }
            if (this._dayCtr != null) {
                if (regexpPattern.length > 1) {
                    regexpPattern += "-";
                }
                regexpPattern += "(\\d{2})";
            }
            if (this._yearCtr != null) {
                if (regexpPattern.length > 1) {
                    regexpPattern += "-";
                }
                regexpPattern += "(\\d{4})";
            }
            regexpPattern += "$";
            var re = new RegExp(regexpPattern);
            var match = value.match(re);
            if (match != null) {
                var index = 1;
                if (this._monthCtr != null) {
                    this._monthVal = match[index];
                    index++;
                }
                if (this._dayCtr != null) {
                    this._dayVal = match[index];
                    index++;
                }
                if (this._yearCtr != null) {
                    this._yearVal = match[index];
                    index++;
                }
                this._field.set_value(value);
            } else {
                this._monthVal = "";
                this._dayVal = "";
                this._yearVal = "";
            }
            if (this._monthCtr != null) {
                this._monthCtr.value = this._monthVal;
            }
            if (this._dayCtr != null) {
                this._dayCtr.value = this._dayVal;
            }
            if (this._yearCtr != null) {
                this._yearCtr.value = this._yearVal;
            }
        }
        catch (ex) {
        } finally {
            this._isLoading = false;
        }
    },

    _year_changed: function () {
        if (this._isLoading) { return; }
        var val = this._yearCtr.value;
        if (/^\d{4}$/.test(val)) {
            if (parseInt(val) > 0) {
                this._yearVal = val;
            }
            else {
                this._yearVal = null;
            }
        }
        else {
            this._yearVal = null;
        }
        this.recalculateDate();
    },

    _month_changed: function () {
        if (this._isLoading) { return; }
        var val = this._monthCtr.value;
        if (/^\d{2}$/.test(val)) {
            this._monthVal = val;
        }
        else {
            this._monthVal = null;
        }
        // rebuild day options
        if (this._dayCtr != null) {
            var maxDay;
            switch (val) {
                case "02":
                    maxDay = 29;
                    break;
                case "04":
                case "06":
                case "09":
                case "11":
                    maxDay = 30;
                    break;
                default:
                    maxDay = 31;
                    break;
            }
            var day = $(this._dayCtr);
            var options = $("option", this._dayCtr);
            if (options.length > (parseInt(maxDay) + 1)) {
                options.slice(parseInt(maxDay) + 1).remove();
            }
            else if (options.length < (parseInt(maxDay) + 1)) {
                var last = parseInt(options.last().attr("value"));
                for (var i = last + 1; i <= parseInt(maxDay); i++) {
                    day.append($("<option value=\"" + (i < 10 ? "0" + i.toString() : i.toString()) + "\">" + i.toString() + "</option>"));
                }
            }
        }
        this.recalculateDate();
    },

    _day_changed: function () {
        if (this._isLoading) { return; }
        var val = this._dayCtr.value;
        if (val.length == 1) {
            val = "0" + val;
        }
        if (/^\d{2}$/.test(val)) {
            this._dayVal = val;
        }
        else {
            this._dayVal = null;
        }
        this.recalculateDate();
    },

    recalculateDate: function () {
        this.log("Rez.Survey.Extenders.Date.recalculateDate() called [" + this.get_id() + "]");
        if (
            (this._yearCtr != null && (this._yearVal == null || this._yearVal.length == 0))
            ||
            (this._monthCtr != null && (this._monthVal == null || this._monthVal.length == 0))
            ||
            (this._dayCtr != null && (this._dayVal == null || this._dayVal.length == 0))
        ) {
            this._field.set_value("");
        }
        else {
            var year = 0;
            var month = 0;
            var day = 1;
            var calculatedValue = "";
            if (this._yearCtr != null) {
                year = parseInt(this._yearVal.toString(), 10);
                calculatedValue = this._yearVal.toString();
            }
            if (this._dayCtr != null) {
                day = parseInt(this._dayVal.toString(), 10);
                if (calculatedValue.length > 0) {
                    calculatedValue = this._dayVal.toString() + "-" + calculatedValue;
                }
                else {
                    calculatedValue = this._dayVal.toString();
                }
            }
            if (this._monthCtr != null) {
                month = parseInt(this._monthVal.toString(), 10) - 1;
                if (calculatedValue.length > 0) {
                    calculatedValue = this._monthVal.toString() + "-" + calculatedValue;
                }
                else {
                    calculatedValue = this._monthVal.toString();
                }
            }
            if (year > 0 && month >= 0 && month < 12 && day > 0) {
                var daysInMonth = 32 - new Date(year, month, 32).getDate();
                if (day <= daysInMonth) {
                    this._field.set_value(calculatedValue, new Rez.Survey.VariableChangedEventArgs(this.get_parent(), this._field.get_value(), calculatedValue));
                    return;
                }
            }
            this._field.set_value("", new Rez.Survey.VariableChangedEventArgs(this.get_parent(), this._field.get_value(), "")); // if we get here, then the date is not valid. Clear it.
        }
    },

    _month_focus: function () {
        this.get_question().focus();
    },

    _day_focus: function () {
        this.get_question().focus();
    },

    _year_focus: function () {
        this.get_question().focus();
    },

    get_question: function () {
        return this._parentQuestion;
    },

    get_hiddenCtrId: function () {
        return this._hiddenCtrId;
    },
    set_hiddenCtrId: function (value) {
        this._hiddenCtrId = value;
    },

    get_monthCtrId: function () {
        return this._monthCtrId;
    },
    set_monthCtrId: function (value) {
        this._monthCtrId = value;
    },

    get_dayCtrId: function () {
        return this._dayCtrId;
    },
    set_dayCtrId: function (value) {
        this._dayCtrId = value;
    },

    get_yearCtrId: function () {
        return this._yearCtrId;
    },
    set_yearCtrId: function (value) {
        this._yearCtrId = value;
    }

}

Rez.Survey.Extenders.Date.descriptor = {
    properties: [
                    { name: "hiddenCtrId", type: String },
                    { name: "monthCtrId", type: String },
                    { name: "dayCtrId", type: String },
                    { name: "yearCtrId", type: String }
                ]
}

Rez.Survey.Extenders.Date.registerClass("Rez.Survey.Extenders.Date", Rez.Survey.Control);

/// <reference name="MicrosoftAjax.js"/>

Type.registerNamespace("Rez.Survey.Extenders");

Rez.Survey.Extenders.FullName = function(element) {

    Rez.Survey.Extenders.FullName.initializeBase(this, [element]);

    this._questionElement = null; // the parent question element.

    this._prefixControl = null; // the reference to the prefix select html element.
    this._firstControl = null; // the reference to the first name textbox html element.
    this._middleControl = null; // the reference to the middle initial textbox html element.
    this._lastControl = null; // the reference to the last name textbox html element.
    this._suffixControl = null; // the reference to the suffix select html element.
};

Rez.Survey.Extenders.FullName.prototype = {
    initialize: function() {
        Rez.Survey.Extenders.FullName.callBaseMethod(this, "initialize");
        // wire change events
        window.$addHandler(this.get_prefixControl(), "focus", Function.createDelegate(this, this._control_focus));
        window.$addHandler(this.get_firstControl(), "focus", Function.createDelegate(this, this._control_focus));
        window.$addHandler(this.get_middleControl(), "focus", Function.createDelegate(this, this._control_focus));
        window.$addHandler(this.get_lastControl(), "focus", Function.createDelegate(this, this._control_focus));
        window.$addHandler(this.get_suffixControl(), "focus", Function.createDelegate(this, this._control_focus));
    },

    configure: function(parent) {
        this._questionElement = parent;
        var q = this.get_question();
        var variables = q.get_variableNames();
        if (variables.length == 5) {
            // IMPORTANT :	the field array must contain the fields in a predefined Order.
            // this wraps/converts the HTML "Control" Element values to "Rez.Survey.Field" objects.
            this.set_prefixControl(window.$create(Rez.Survey.Field, { "FieldId": variables[0].id, "FieldIndex": variables[0].index }, null, null, this.get_prefixControl()));
            this.set_firstControl(window.$create(Rez.Survey.Field, { "FieldId": variables[1].id, "FieldIndex": variables[1].index }, null, null, this.get_firstControl()));
            this.set_middleControl(window.$create(Rez.Survey.Field, { "FieldId": variables[2].id, "FieldIndex": variables[2].index }, null, null, this.get_middleControl()));
            this.set_lastControl(window.$create(Rez.Survey.Field, { "FieldId": variables[3].id, "FieldIndex": variables[3].index }, null, null, this.get_lastControl()));
            this.set_suffixControl(window.$create(Rez.Survey.Field, { "FieldId": variables[4].id, "FieldIndex": variables[4].index }, null, null, this.get_suffixControl()));

            this.get_prefixControl().set_parentQuestion(parent);
            this.get_firstControl().set_parentQuestion(parent);
            this.get_middleControl().set_parentQuestion(parent);
            this.get_lastControl().set_parentQuestion(parent);
            this.get_suffixControl().set_parentQuestion(parent);

        }
        else {
            throw "Invalid number of variables. the Full Name Extender requires the parent question to define 5 variable references in a specific order (prefix, first, middle, last, suffix)";
        }

        //when key is pressed in the textbox
        $(this.get_firstControl().get_element()).keypress(Function.createDelegate(this, this._nameOnly));
        $(this.get_middleControl().get_element()).keypress(Function.createDelegate(this, this._lettersOnly));
        $(this.get_lastControl().get_element()).keypress(Function.createDelegate(this, this._nameOnly));

    },
    _lettersOnly: function(e) {
        this._inputLimiter(e, "Letters");
    },
    _nameOnly: function(e) {
        this._inputLimiter(e, "NameCharacters");
    },
    _inputLimiter: function(e, allow) {
        //debugger;
        var abort = false;
        var allowableCharacters = '';
        if (allow == 'Letters') {
            allowableCharacters = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
        }
        if (allow == 'Numbers') {
            allowableCharacters = '1234567890';
        }
        if (allow == 'NameCharacters') {
            allowableCharacters = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-.\'';
        }
        if (allow == 'NameCharactersAndNumbers') {
            allowableCharacters = '1234567890 ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-\'';
        }
        var k;
        k = document.all ? parseInt(e.keyCode) : parseInt(e.which);
        if (k != 13 && k != 8 && k != 0) {
            if ((e.ctrlKey == false) && (e.altKey == false)) {
                abort = (allowableCharacters.indexOf(String.fromCharCode(k)) == -1);
            }
        }
        if (abort) {
            e.preventDefault();
            return false;
        }
    },

    load: function() {

    },
    get_question: function() {
        return this._questionElement;
    },

    set_prefixControl: function(value) {
        this._prefixControl = value;
    },
    get_prefixControl: function() {
        return this._prefixControl;
    },

    set_firstControl: function(value) {
        this._firstControl = value;
    },
    get_firstControl: function() {
        return this._firstControl;
    },

    set_middleControl: function(value) {
        this._middleControl = value;
    },
    get_middleControl: function() {
        return this._middleControl;
    },

    set_lastControl: function(value) {
        this._lastControl = value;
    },
    get_lastControl: function() {
        return this._lastControl;
    },

    set_suffixControl: function(value) {
        this._suffixControl = value;
    },
    get_suffixControl: function() {
        return this._suffixControl;
    },

    _control_focus: function(e) {
        this.get_question().focus(e);
    }
};

Rez.Survey.Extenders.FullName.descriptor = {
    properties:
                [
                    // { name: "questionName", type: String }
                    { name: "prefixControl", type: Object }
                    , { name: "firstControl", type: Object }
                    , { name: "middleControl", type: Object }
                    , { name: "lastControl", type: Object }
                    , { name: "suffixControl", type: Object }
                ]
}

Rez.Survey.Extenders.FullName.registerClass("Rez.Survey.Extenders.FullName", Sys.UI.Control);

/*
    jQuery Masked Input Plugin
    Copyright (c) 2007 - 2015 Josh Bush (digitalbush.com)
    Licensed under the MIT license (http://digitalbush.com/projects/masked-input-plugin/#license)
    Version: 1.4.1
*/
!function (factory) {
    "function" == typeof define && define.amd ? define(["jquery"], factory) : factory("object" == typeof exports ? require("jquery") : jQuery);
}(function ($) {
    var caretTimeoutId, ua = navigator.userAgent, iPhone = /iphone/i.test(ua), chrome = /chrome/i.test(ua), android = /android/i.test(ua);
    $.mask = {
        definitions: {
            "9": "[0-9]",
            a: "[A-Za-z]",
            "*": "[A-Za-z0-9]"
        },
        autoclear: !0,
        dataName: "rawMaskFn",
        placeholder: "_"
    }, $.fn.extend({
        caret: function (begin, end) {
            var range;
            if (0 !== this.length && !this.is(":hidden")) return "number" == typeof begin ? (end = "number" == typeof end ? end : begin,
            this.each(function () {
                this.setSelectionRange ? this.setSelectionRange(begin, end) : this.createTextRange && (range = this.createTextRange(),
                range.collapse(!0), range.moveEnd("character", end), range.moveStart("character", begin),
                range.select());
            })) : (this[0].setSelectionRange ? (begin = this[0].selectionStart, end = this[0].selectionEnd) : document.selection && document.selection.createRange && (range = document.selection.createRange(),
            begin = 0 - range.duplicate().moveStart("character", -1e5), end = begin + range.text.length),
            {
                begin: begin,
                end: end
            });
        },
        unmask: function () {
            return this.trigger("unmask");
        },
        mask: function (mask, settings) {
            var input, defs, tests, partialPosition, firstNonMaskPos, lastRequiredNonMaskPos, len, oldVal;
            if (!mask && this.length > 0) {
                input = $(this[0]);
                var fn = input.data($.mask.dataName);
                return fn ? fn() : void 0;
            }
            return settings = $.extend({
                autoclear: $.mask.autoclear,
                placeholder: $.mask.placeholder,
                completed: null
            }, settings), defs = $.mask.definitions, tests = [], partialPosition = len = mask.length,
            firstNonMaskPos = null, $.each(mask.split(""), function (i, c) {
                "?" == c ? (len--, partialPosition = i) : defs[c] ? (tests.push(new RegExp(defs[c])),
                null === firstNonMaskPos && (firstNonMaskPos = tests.length - 1), partialPosition > i && (lastRequiredNonMaskPos = tests.length - 1)) : tests.push(null);
            }), this.trigger("unmask").each(function () {
                function tryFireCompleted() {
                    if (settings.completed) {
                        for (var i = firstNonMaskPos; lastRequiredNonMaskPos >= i; i++) if (tests[i] && buffer[i] === getPlaceholder(i)) return;
                        settings.completed.call(input);
                    }
                }
                function getPlaceholder(i) {
                    return settings.placeholder.charAt(i < settings.placeholder.length ? i : 0);
                }
                function seekNext(pos) {
                    for (; ++pos < len && !tests[pos];);
                    return pos;
                }
                function seekPrev(pos) {
                    for (; --pos >= 0 && !tests[pos];);
                    return pos;
                }
                function shiftL(begin, end) {
                    var i, j;
                    if (!(0 > begin)) {
                        for (i = begin, j = seekNext(end) ; len > i; i++) if (tests[i]) {
                            if (!(len > j && tests[i].test(buffer[j]))) break;
                            buffer[i] = buffer[j], buffer[j] = getPlaceholder(j), j = seekNext(j);
                        }
                        writeBuffer(), input.caret(Math.max(firstNonMaskPos, begin));
                    }
                }
                function shiftR(pos) {
                    var i, c, j, t;
                    for (i = pos, c = getPlaceholder(pos) ; len > i; i++) if (tests[i]) {
                        if (j = seekNext(i), t = buffer[i], buffer[i] = c, !(len > j && tests[j].test(t))) break;
                        c = t;
                    }
                }
                function androidInputEvent() {
                    var curVal = input.val(), pos = input.caret();
                    if (oldVal && oldVal.length && oldVal.length > curVal.length) {
                        for (checkVal(!0) ; pos.begin > 0 && !tests[pos.begin - 1];) pos.begin--;
                        if (0 === pos.begin) for (; pos.begin < firstNonMaskPos && !tests[pos.begin];) pos.begin++;
                        input.caret(pos.begin, pos.begin);
                    } else {
                        for (checkVal(!0) ; pos.begin < len && !tests[pos.begin];) pos.begin++;
                        input.caret(pos.begin, pos.begin);
                    }
                    tryFireCompleted();
                }
                function blurEvent() {
                    checkVal(), input.val() != focusText && input.change();
                }
                function keydownEvent(e) {
                    if (!input.prop("readonly")) {
                        var pos, begin, end, k = e.which || e.keyCode;
                        oldVal = input.val(), 8 === k || 46 === k || iPhone && 127 === k ? (pos = input.caret(),
                        begin = pos.begin, end = pos.end, end - begin === 0 && (begin = 46 !== k ? seekPrev(begin) : end = seekNext(begin - 1),
                        end = 46 === k ? seekNext(end) : end), clearBuffer(begin, end), shiftL(begin, end - 1),
                        e.preventDefault()) : 13 === k ? blurEvent.call(this, e) : 27 === k && (input.val(focusText),
                        input.caret(0, checkVal()), e.preventDefault());
                    }
                }
                function keypressEvent(e) {
                    if (!input.prop("readonly")) {
                        var p, c, next, k = e.which || e.keyCode, pos = input.caret();
                        if (!(e.ctrlKey || e.altKey || e.metaKey || 32 > k) && k && 13 !== k) {
                            if (pos.end - pos.begin !== 0 && (clearBuffer(pos.begin, pos.end), shiftL(pos.begin, pos.end - 1)),
                            p = seekNext(pos.begin - 1), len > p && (c = String.fromCharCode(k), tests[p].test(c))) {
                                if (shiftR(p), buffer[p] = c, writeBuffer(), next = seekNext(p), android) {
                                    var proxy = function () {
                                        $.proxy($.fn.caret, input, next)();
                                    };
                                    setTimeout(proxy, 0);
                                } else input.caret(next);
                                pos.begin <= lastRequiredNonMaskPos && tryFireCompleted();
                            }
                            e.preventDefault();
                        }
                    }
                }
                function clearBuffer(start, end) {
                    var i;
                    for (i = start; end > i && len > i; i++) tests[i] && (buffer[i] = getPlaceholder(i));
                }
                function writeBuffer() {
                    input.val(buffer.join(""));
                }
                function checkVal(allow) {
                    var i, c, pos, test = input.val(), lastMatch = -1;
                    for (i = 0, pos = 0; len > i; i++) if (tests[i]) {
                        for (buffer[i] = getPlaceholder(i) ; pos++ < test.length;) if (c = test.charAt(pos - 1),
                        tests[i].test(c)) {
                            buffer[i] = c, lastMatch = i;
                            break;
                        }
                        if (pos > test.length) {
                            clearBuffer(i + 1, len);
                            break;
                        }
                    } else buffer[i] === test.charAt(pos) && pos++, partialPosition > i && (lastMatch = i);
                    return allow ? writeBuffer() : partialPosition > lastMatch + 1 ? settings.autoclear || buffer.join("") === defaultBuffer ? (input.val() && input.val(""),
                    clearBuffer(0, len)) : writeBuffer() : (writeBuffer(), input.val(input.val().substring(0, lastMatch + 1))),
                    partialPosition ? i : firstNonMaskPos;
                }
                var input = $(this), buffer = $.map(mask.split(""), function (c, i) {
                    return "?" != c ? defs[c] ? getPlaceholder(i) : c : void 0;
                }), defaultBuffer = buffer.join(""), focusText = input.val();
                input.data($.mask.dataName, function () {
                    return $.map(buffer, function (c, i) {
                        return tests[i] && c != getPlaceholder(i) ? c : null;
                    }).join("");
                }), input.one("unmask", function () {
                    input.off(".mask").removeData($.mask.dataName);
                }).on("focus.mask", function () {
                    if (!input.prop("readonly")) {
                        clearTimeout(caretTimeoutId);
                        var pos;
                        focusText = input.val(), pos = checkVal(), caretTimeoutId = setTimeout(function () {
                            input.get(0) === document.activeElement && (writeBuffer(), pos == mask.replace("?", "").length ? input.caret(0, pos) : input.caret(pos));
                        }, 10);
                    }
                }).on("blur.mask", blurEvent).on("keydown.mask", keydownEvent).on("keypress.mask", keypressEvent).on("input.mask paste.mask", function () {
                    input.prop("readonly") || setTimeout(function () {
                        var pos = checkVal(!0);
                        input.caret(pos), tryFireCompleted();
                    }, 0);
                }), chrome && android && input.off("input.mask").on("input.mask", androidInputEvent),
                checkVal();
            });
        }
    });
});