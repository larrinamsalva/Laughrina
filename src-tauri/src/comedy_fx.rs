// Deterministic, local mono sound effects. No microphone, file access or network.
const RATE: f64 = 22050.0;
fn sine(f:f64,t:f64)->f64 {(std::f64::consts::TAU*f*t).sin()}
fn decay(t:f64,k:f64)->f64 {(-t.max(0.0)*k).exp()}
pub fn render(effect:&str)->Option<Vec<i16>>{
    let duration:f64=match effect {"applause"=>2.1,"crickets"=>2.4,"boo"=>1.6,"drum"=>1.6,"fart"=>0.85,"wah"=>1.65,"rimshot"=>0.55,_=>return None};
    let mut seed=48271u32;let mut low=0.0;
    let mut result=Vec::with_capacity((RATE*duration).round() as usize);
    for i in 0..(RATE*duration).round() as usize {
        let t=i as f64/RATE;
        seed=seed.wrapping_mul(1664525).wrapping_add(1013904223);
        let noise=seed as f64/2147483648.0-1.0;
        low=low*0.82+noise*0.18;
        let x=match effect {
            "applause"=> {
                let claps=[0.063,0.091,0.117,0.143,0.179,0.223,0.263];
                let mut v=0.0;
                for (j,period) in claps.iter().enumerate(){let u=(t+j as f64*0.019)%*period;v+=(noise*0.75+low*0.25)*decay(u,65.0)/claps.len() as f64;}
                v*(t*12.0).min(1.0)*((duration-t)*4.0).min(1.0)*1.5
            },
            "crickets"=>{let u=t%0.39;let chirp=if u<0.13{sine(25.0,u).max(0.0).powi(2)*(std::f64::consts::PI*u/0.13).sin()}else{0.0};0.42*chirp*(sine(3860.0,t)+0.3*sine(4220.0,t))},
            "boo"=>{let f=114.0-24.0*t/duration;(sine(f,t)+0.38*sine(f*2.0,t)+0.24*sine(f*3.0,t)+0.15*sine(f*5.0,t))*0.32*(t*7.0).min(1.0)*((duration-t)*4.0).min(1.0)*(0.86+0.14*sine(5.0,t))},
            "drum"=>{let hit=t%0.08; let v=(noise*0.68+low*0.32)*decay(hit,45.0)*(0.45+0.4*t/duration);v+if t>1.28{(noise*0.18+sine(190.0,t)*0.14)*decay(t-1.28,12.0)}else{0.0}},
            "fart"=>{let phase=std::f64::consts::TAU*(91.0*t-28.0*t*t);(phase.sin()+0.43*(2.0*phase).sin()+0.23*(3.0*phase).sin()+low*0.4)*0.45*(t*35.0).min(1.0)*(1.0-t/duration).max(0.0)*(0.7+0.3*sine(15.0,t))},
            "wah"=>{let note=((t/0.4).floor() as usize).min(3);let u=t-note as f64*0.4;let f=[392.0,370.0,349.0,261.0][note];(sine(f,t)+0.42*sine(2.0*f,t)+0.24*sine(3.0*f,t))*0.35*(u*25.0).min(1.0)*decay(u,if note==3{5.0}else{9.0})},
            "rimshot"=>{let v=(noise*0.62+sine(175.0,t)*0.36)*decay(t,20.0);v+if t>0.09{(noise*0.35+sine(3450.0,t)*0.14)*decay(t-0.09,13.0)}else{0.0}},
            _=>0.0
        };
        result.push((x*((duration-t)*45.0).min(1.0)).clamp(-0.85,0.85).mul_add(32767.0,0.0).round() as i16);
    }
    Some(result)
}
#[cfg(test)]
mod tests{
    use super::*;
    #[test]fn distinct_bounded_non_silent_effects(){
        let mut previous=Vec::new();
        for (effect,duration) in [("applause",2.1),("crickets",2.4),("boo",1.6),("drum",1.6),("fart",0.85),("wah",1.65),("rimshot",0.55)]{
            let pcm=render(effect).unwrap();
            assert_eq!(pcm.len(),(duration*RATE).round() as usize);
            assert!(pcm.iter().any(|v|v.abs()>1000));
            assert!(pcm.iter().all(|v|v.abs()<28000));
            assert!(!previous.contains(&pcm));previous.push(pcm);
        }
        assert!(render("unknown").is_none());
    }
}
