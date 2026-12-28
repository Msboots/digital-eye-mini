/* Digital Eye by daniil43ru (MIT), mini adaptation, sprite atlas glyphs JetBrains Mono ExtraBold (SIL OFL 1.1). */
const Desklet = imports.ui.desklet;
const Settings = imports.ui.settings;
const St = imports.gi.St;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const DIRECTIONS = [[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
function nearestDirection(dx, dy, scale) {
    let x = Math.abs(dx) < scale*0.18 ? 0 : Math.sign(dx);
    let y = Math.abs(dy) < scale*0.18 ? 0 : Math.sign(dy);
    if (Math.abs(dx) > Math.abs(dy)*2.2) y=0;
    if (Math.abs(dy) > Math.abs(dx)*2.2) x=0;
    return DIRECTIONS.findIndex(pair=>pair[0]===x && pair[1]===y);
}
class MiniEye extends Desklet.Desklet {
    constructor(metadata, id) {
        super(metadata,id);
        this._dead=false; this._timer=0; this._gaze=0;this._phase=0;this._lastPointer=null;
        this._lastMotion=0;this._nextWander=0;this._nextBlink=0;this._blinkUntil=0;this._lastKey='';
        this.size=150;this.follow=true;this.animation=true;
        this._frames=[];
        for(let dir=0;dir<10;dir++){
            this._frames[dir]=[];
            for(let i=0;i<9;i++)this._frames[dir][i]=Gio.icon_new_for_string(metadata.path+'/frames-clean/'+dir+'-'+i+'.png');
        }
        this._eye=new St.Icon({gicon:this._frames[0][0],icon_size:this.size,style_class:'mini-eye-icon'});
        this.setContent(this._eye);this.setHeader('Digital Eye Mini');
        this.settings=new Settings.DeskletSettings(this,metadata.uuid,id);
        this.settings.bind('size','size',()=>this._resize());
        this.settings.bind('follow','follow',()=>{});
        this.settings.bind('animation','animation',()=>{});
        this._resize();
    }
    _resize(){if(this._eye)this._eye.icon_size=Math.max(64,Math.min(300,Number(this.size)||150));}
    on_desklet_added_to_desktop(){
        if(this._timer)return;
        this._tick();
        this._timer=GLib.timeout_add(GLib.PRIORITY_DEFAULT,83,()=>{if(this._dead)return GLib.SOURCE_REMOVE;this._tick();return GLib.SOURCE_CONTINUE;});
    }
    _tick(){
        if(!this.animation){this._show(0,0);return;}
        const now=GLib.get_monotonic_time()/1000000;
        const [mx,my]=global.get_pointer();
        if(!this._lastPointer||mx!==this._lastPointer[0]||my!==this._lastPointer[1]){
            this._lastPointer=[mx,my];this._lastMotion=now;
        }
        if(this.follow&&now-this._lastMotion<2){
            const [wx,wy]=this._eye.get_transformed_position();
            const [aw,ah]=this._eye.get_transformed_size();
            this._gaze=Math.max(0,nearestDirection(mx-wx-aw/2,my-wy-ah*.46,this.size));
            this._nextWander=now;
        }else if(now>=this._nextWander){
            this._gaze=Math.random()<0.25?0:Math.floor(Math.random()*9);
            this._nextWander=now+1+Math.random()*3;
        }
        if(!this._nextBlink)this._nextBlink=now+3;
        if(now>=this._nextBlink){
            this._blinkUntil=now+0.125;this._nextBlink=now+2.5+Math.random()*4;
        }
        this._phase=(this._phase+1)%9;
        this._show(now<this._blinkUntil?9:this._gaze,this._phase);
    }
    _show(dir,phase){
        const key=dir+':'+phase;if(key===this._lastKey)return;
        this._eye.gicon=this._frames[dir][phase];this._lastKey=key;
    }
    on_desklet_removed(){
        this._dead=true;
        if(this._timer){GLib.source_remove(this._timer);this._timer=0;}
        if(this.settings&&this.settings.finalize)this.settings.finalize();
    }
}
function main(metadata,id){return new MiniEye(metadata,id);}
