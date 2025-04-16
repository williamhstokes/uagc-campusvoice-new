


$(function(){
    
    if (window.location != window.parent.location) {
        return;
    }

    $._debugToolWin = $("<div id='db-tool-layer' style='z-index:1000; position: fixed; padding: 10px; border: solid 1px black; top: 0px; left:10px; background-color: white; display:none;'></div>");
    
    
    var loadTransaction = $("<div style='margin:5px; text-align: right;'><span>load survey transaction: </span><input type='text' title='stid for testing'/></div>")
    $("input", loadTransaction).keypress(function(e) {
        if (e.which == 13)  {
            try {
                window.location.href = "survey.aspx?stid=" + $(this).val();
            } catch(e) { }
            $(this).val("");
        }
    });
    $._debugToolWin.append(loadTransaction);

    var testcase = $("<div style='margin:5px; text-align: right;'><div><span>load test case: </span><input id='db-testcaseidval' type='text' title='test case id form testing'/></div><div id='db-testcaseerror' style='color:red; text-align:right;'/></div>");
    $("input", testcase).keypress(function(e) {
        if (e.which == 13) {
            try {
                window.location.href = "survey.aspx?testid=" + $(this).val();
            } catch(e) { }
            $(this).val("");
        }
    });
    $._debugToolWin.append(testcase);

    $._debugToolWin.append($("<div style='margin: 5px;'><a href='survey.aspx?clearsession=true' title='This click will start a new session and cause the current session to \"end\"'>New Session...</a></div>"));

    $._debugToolWin.append($("<div style='margin:5px;'><a href='survey.aspx?stid=0'>Start New...</a> (<a href='survey.aspx?clearsession=true&stid=0' title='starting new with a new session will be most like when a user first lands on the site.  You may still need to use the clear cache link to reload school settings.'>With new session</a>)</div>"));

    $._debugToolWin.append($("<div style='margin:5px;'><a href='survey.aspx?clearcache=true'>Clear Cache...</a></div>"));

    outputClearCache = $("<div style='margin: 5px;'><a title='Clicking here should clear cached items specific for the output look and feel' class='clear-output-cache' href='#'>Clear Cache (for Output)...</a></div>");

    $("a", outputClearCache).click(function(e){
        e.preventDefault();
        $.ajax({
            url: "/Utility.asmx/ClearCache",
            type: "POST",
            contentType: "application/json; charset=utf-8",
            data: "{}",
            dataType: "json",
            async: false,
            success: function(data) {
                window.location.reload(true);
            },
            error: function(){
                alert("Error clearing cache.");
            }
        });
        return false;
    });

    $._debugToolWin.append(outputClearCache);

    $._debugToolWin.append($("<div style='margin:5px;'><a href='process.aspx?action=getxml'>View Calcs XML...</a></div>"));
    
    $._debugToolWin.append($("<div style='margin:5px;'><a href='survey.aspx?resetcaptcha=true'>Reset Captcha Count to 0</a></div>"));

    $._debugToolWin.append($("<div style='margin:5px;'><a href='survey.aspx?resetstatus=true'>Set Survey Complete Status</a></div>"));

    var outputResults = $("<div style='margin:5px;'><a href='#' class='showoutputresutls'>View Output Results</a></div>");
    $._debugToolWin.append(outputResults);
    outputResults.click(function(evt){
        evt.preventDefault();
        $._debugToolWin.hide();
        var dlg = $("<div id='outputResultDlg' style='position:absolute;top:100px;left:100px;padding:5px;background-color:white; border:solid 1px black;'><div style='padding: 5px;'><a href='#' class='close'>close</a></div><div><textarea class='outputValues' style='width:600px;height:400px;'></textarea></div></div>");
        $(".close", dlg).click(function(e){
            e.preventDefault();
            $("#outputResultDlg").remove();
            return false;
        });
        $("body").append(dlg);
        var output = "";
        $("span.outputContent").each(function(index, element){
            var valArr = $(this).attr("id").split('-');
            var indexVal = valArr[1];
            var labelVal = $(this).html().replace('&amp;', '&');
            output += $(this).attr("id") + " = \"" + $(this).html() + "\"\n";
        });
        $("#outputResultDlg .outputValues").val(output);
                           
    });

    

    $("body").append($._debugToolWin);


    $._debugTool = $("<div id='db-tool' style='position: fixed; top: 0px; left:0px; width: 10px; height: 10px; cursor:pointer; padding: 0px 3px;'>&gt;</div>");
    $._debugTool.data("state", "closed");
    $._debugTool.click(function() {
        if ($._debugToolWin.data("state") == "open"){
            HideDebugTool();
        }else{
            ShowDebugTool();
        }
        return false;
    });


    

}); 
$.__host_name = "ashford.studentaidcalculator.com";
$.__host_domain = ".studentaidcalculator.com";
$.__host_port = ""
function ShowNpcs(x, y){
    var d = $("<div id='NPCsPicker' style='z-index: 1001; padding: 10px; background-color: White; border: 1px solid black; position: fixed; top: 10px; left: 200px; width: 400px; height: 400px;'>... loading ...</div>");
    d.css({top: x, left: y})
    $("body").append(d);

    $.ajax({
        url: "/Utility.asmx/GetNPCs",
        type: "POST",
        contentType: "application/json; charset=utf-8",
        data: "{}",
        dataType: "json",
        success: function(rsp){
            var path = "/";
            var data = rsp.d;
            $("#NPCsPicker").empty();

            
            var header = $("<div/>").css({ "border-bottom" : "solid 1px black", "background-color" : "#eeeeee", "position" : "absolute", "top" : 0, "left": 0, "right" : 0, height: 44 });
            d.append(header);

            var schools = $("<div/>").css({ "overflow" : "auto", "position": "absolute", "top": 45, "left": 0, "right": 0, "bottom": 0, "padding" : 4 });
            d.append(schools);

           header.append("<select class='themeChoice' style='position: absolute;top:3px;left:3px;'><option value=''>[ filter By Theme ]</option></select><a class='close' href='#' style='position:absolute;top:3px;right:3px;'>close</a>");
            var themes = new Array();
            for (var i = 0; i < data.length; i++) {
                if (data[i].Theme == null || data[i].Theme == ""){
                    continue;
                }
                if (!Array.contains(themes, data[i].Theme)) {
                    Array.add(themes, data[i].Theme);
                }
                var ii = $("<div class='school' data-theme='" + data[i].Theme + "' style='margin: 6px 0;'><a href='http://" + data[i].HostNamePrefix + $.__host_domain + $.__host_port + path + "' style='font-size: 16px; font-weight: bold;'>" + data[i].HostNamePrefix + "<span style='color: #888888;'>" + $.__host_domain + "</span></a><div style='color: #aaaaaa'>theme: <b>" + data[i].Theme + "</b> , school: <b>" + data[i].RootSchoolId + "</b> , affiliate: <b>" + data[i].AffiliateId + "</b></div></div>");
                schools.append(ii);
                if ($.__host_name.toLowerCase() == data[i].HostNamePrefix.toLowerCase() + $.__host_domain){
                    ii.attr("class", "current-domain");
                }
            }
            Array.forEach(themes, function(element, index, array) {
                $("#NPCsPicker .themeChoice").append("<option value='" + element + "'>" + element + "</option>")
            });
            $(".current-domain").css("background-color", "#800");
            schools.animate({scrollTop: $(".current-domain").position().top});
            $("#NPCsPicker a.close").click(function(e){
                e.preventDefault();
                $("#NPCsPicker").remove();
                return false;
            });
            $("#NPCsPicker select.themeChoice").change(function() {
                var v = $(this).val();
                if (v.length == 0) {
                    $("#NPCsPicker .school").show();
                }
                else {
                    $("#NPCsPicker .school").show();
                    $("#NPCsPicker .school[data-theme!='" + v + "']").hide();
                }
            });
        }

    });

}

function ShowDebugTool(testcase_id, testcase_error){
    
    if (testcase_id != null){
        $("#db-testcaseidval").val(testcase_id);
    }
    if (testcase_error != null){
        $("#db-testcaseerror").val(testcase_error);
    }

    $._debugToolWin.show();
    $._debugTool.html("&lt;");
    $._debugToolWin.data("state","open");
}
function HideDebugTool(){
    $._debugToolWin.hide();
    $._debugTool.html("&gt;");
    $._debugToolWin.data("state","closed");

    $("#db-testcaseidval").val("");
    $("#db-testcaseerror").val("");

}

